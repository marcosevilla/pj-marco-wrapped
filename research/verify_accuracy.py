#!/usr/bin/env python3
"""
Verify which extraction is more accurate by sampling directly from the database
"""

import sqlite3
import os
import re
from datetime import datetime, timedelta
from collections import Counter

PHONE_NUMBER = '+13107452188'
MESSAGES_DB = os.path.expanduser('~/Library/Messages/chat.db')

def extract_text_from_attributed_body(attributed_body):
    """Extract readable text from attributedBody binary data"""
    if not attributed_body:
        return None
    try:
        body_str = attributed_body.decode('utf-8', errors='ignore')
        match = re.search(r'NSString.{1,20}?(.{2,500}?)(?:NSDictionary|NSNumber|$)', body_str)
        if match:
            text = match.group(1)
            text = re.sub(r'[\x00-\x1f]', '', text)
            text = text.strip()
            if len(text) > 1:
                return text
    except:
        pass
    return None

conn = sqlite3.connect(MESSAGES_DB)
cursor = conn.cursor()

print("="*70)
print("DATABASE VERIFICATION: Which Extraction is Accurate?")
print("="*70)

# 1. Total messages in 2025
print("\n" + "-"*70)
print("1. TOTAL MESSAGE COUNT FOR 2025")
print("-"*70)

query = '''
SELECT COUNT(*)
FROM message m
JOIN chat_message_join cmj ON m.rowid = cmj.message_id
JOIN chat c ON cmj.chat_id = c.rowid
WHERE c.chat_identifier = ?
  AND datetime(m.date/1000000000 + 978307200, 'unixepoch', 'localtime') >= '2025-01-01'
  AND datetime(m.date/1000000000 + 978307200, 'unixepoch', 'localtime') < '2026-01-01'
'''
cursor.execute(query, (PHONE_NUMBER,))
total_raw = cursor.fetchone()[0]
print(f"Raw message rows in 2025: {total_raw}")

# Now count excluding reactions
query = '''
SELECT m.text, m.attributedBody, m.is_from_me
FROM message m
JOIN chat_message_join cmj ON m.rowid = cmj.message_id
JOIN chat c ON cmj.chat_id = c.rowid
WHERE c.chat_identifier = ?
  AND datetime(m.date/1000000000 + 978307200, 'unixepoch', 'localtime') >= '2025-01-01'
  AND datetime(m.date/1000000000 + 978307200, 'unixepoch', 'localtime') < '2026-01-01'
'''
cursor.execute(query, (PHONE_NUMBER,))

total_msgs = 0
you_sent = 0
pj_sent = 0
reactions = 0

curly_quote = '\u201c'
reaction_starts = [
    f'Loved {curly_quote}', f'Liked {curly_quote}', f'Laughed at {curly_quote}',
    f'Emphasized {curly_quote}', f'Questioned {curly_quote}', f'Disliked {curly_quote}',
    'Loved "', 'Liked "', 'Laughed at "', 'Emphasized "', 'Questioned "', 'Disliked "'
]

for row in cursor.fetchall():
    text = row[0]
    attr_body = row[1]
    is_from_me = row[2]

    # Get text content
    if not text and attr_body:
        text = extract_text_from_attributed_body(attr_body)

    if not text:
        continue

    # Check if reaction
    is_reaction = any(text.startswith(r) for r in reaction_starts)
    if is_reaction:
        reactions += 1
        continue

    total_msgs += 1
    if is_from_me:
        you_sent += 1
    else:
        pj_sent += 1

print(f"\nAfter filtering reactions:")
print(f"  Total messages: {total_msgs}")
print(f"  You sent: {you_sent} ({you_sent/total_msgs*100:.1f}%)")
print(f"  PJ sent: {pj_sent} ({pj_sent/total_msgs*100:.1f}%)")
print(f"  Reactions found: {reactions}")

print(f"\nComparison:")
print(f"  Old storyboard: 16,988 total (You: 43%, PJ: 57%)")
print(f"  New analysis:   15,930 total (You: 53%, PJ: 47%)")
print(f"  Database now:   {total_msgs} total (You: {you_sent/total_msgs*100:.0f}%, PJ: {pj_sent/total_msgs*100:.0f}%)")

# 2. Sample specific messages to verify is_from_me
print("\n" + "-"*70)
print("2. VERIFY is_from_me FLAG (Sample 10 messages)")
print("-"*70)

query = '''
SELECT
    datetime(m.date/1000000000 + 978307200, 'unixepoch', 'localtime') as dt,
    m.is_from_me,
    m.text,
    m.attributedBody
FROM message m
JOIN chat_message_join cmj ON m.rowid = cmj.message_id
JOIN chat c ON cmj.chat_id = c.rowid
WHERE c.chat_identifier = ?
  AND datetime(m.date/1000000000 + 978307200, 'unixepoch', 'localtime') >= '2025-06-01'
  AND datetime(m.date/1000000000 + 978307200, 'unixepoch', 'localtime') < '2025-06-02'
ORDER BY m.date
LIMIT 20
'''
cursor.execute(query, (PHONE_NUMBER,))

print("\nSample messages from June 1, 2025:")
print("(is_from_me=1 means YOU sent it, is_from_me=0 means PJ sent it)\n")

for row in cursor.fetchall():
    dt, is_from_me, text, attr_body = row
    if not text and attr_body:
        text = extract_text_from_attributed_body(attr_body)
    if text:
        sender = "YOU" if is_from_me else "PJ "
        text_preview = text[:60] + "..." if len(text) > 60 else text
        # Skip reactions for clarity
        if not any(text.startswith(r) for r in reaction_starts):
            print(f"[{dt}] {sender}: {text_preview}")

# 3. Who texts first analysis
print("\n" + "-"*70)
print("3. WHO TEXTS FIRST (After 3+ hour gap)")
print("-"*70)

query = '''
SELECT
    datetime(m.date/1000000000 + 978307200, 'unixepoch', 'localtime') as dt,
    m.is_from_me,
    m.text,
    m.attributedBody
FROM message m
JOIN chat_message_join cmj ON m.rowid = cmj.message_id
JOIN chat c ON cmj.chat_id = c.rowid
WHERE c.chat_identifier = ?
  AND datetime(m.date/1000000000 + 978307200, 'unixepoch', 'localtime') >= '2025-01-01'
  AND datetime(m.date/1000000000 + 978307200, 'unixepoch', 'localtime') < '2026-01-01'
ORDER BY m.date
'''
cursor.execute(query, (PHONE_NUMBER,))

messages = []
for row in cursor.fetchall():
    dt_str, is_from_me, text, attr_body = row
    if not text and attr_body:
        text = extract_text_from_attributed_body(attr_body)
    if text and not any(text.startswith(r) for r in reaction_starts):
        messages.append({
            'datetime': datetime.strptime(dt_str, '%Y-%m-%d %H:%M:%S'),
            'is_from_me': is_from_me,
            'text': text
        })

you_first = 0
pj_first = 0

for i in range(1, len(messages)):
    gap = (messages[i]['datetime'] - messages[i-1]['datetime']).total_seconds()
    if gap >= 3 * 3600:  # 3+ hours
        if messages[i]['is_from_me']:
            you_first += 1
        else:
            pj_first += 1

total_starts = you_first + pj_first
print(f"Conversation starts (after 3+ hour gap):")
print(f"  You started first: {you_first} ({you_first/total_starts*100:.1f}%)")
print(f"  PJ started first: {pj_first} ({pj_first/total_starts*100:.1f}%)")

print(f"\nComparison:")
print(f"  Old storyboard: PJ 67%, You 33%")
print(f"  New analysis:   PJ 43%, You 57%")
print(f"  Database now:   PJ {pj_first/total_starts*100:.0f}%, You {you_first/total_starts*100:.0f}%")

# 4. Streak calculation
print("\n" + "-"*70)
print("4. LONGEST DAILY STREAK")
print("-"*70)

# Get all dates with messages
dates_with_messages = set()
for m in messages:
    dates_with_messages.add(m['datetime'].date())

sorted_dates = sorted(dates_with_messages)
print(f"Total days with messages: {len(sorted_dates)}")
print(f"First message: {sorted_dates[0]}")
print(f"Last message: {sorted_dates[-1]}")

# Calculate streaks
max_streak = 1
current_streak = 1
streak_start = sorted_dates[0]
max_streak_start = sorted_dates[0]
max_streak_end = sorted_dates[0]

for i in range(1, len(sorted_dates)):
    if (sorted_dates[i] - sorted_dates[i-1]).days == 1:
        current_streak += 1
        if current_streak > max_streak:
            max_streak = current_streak
            max_streak_end = sorted_dates[i]
            max_streak_start = sorted_dates[i - max_streak + 1]
    else:
        current_streak = 1
        streak_start = sorted_dates[i]

print(f"\nLongest streak: {max_streak} days")
print(f"  From: {max_streak_start} to {max_streak_end}")

print(f"\nComparison:")
print(f"  Old storyboard: 216 days")
print(f"  New analysis:   120 days")
print(f"  Database now:   {max_streak} days")

# 5. Look at gaps to understand streak
print("\n" + "-"*70)
print("5. GAPS IN MESSAGING (days without messages)")
print("-"*70)

gaps = []
for i in range(1, len(sorted_dates)):
    gap_days = (sorted_dates[i] - sorted_dates[i-1]).days
    if gap_days > 1:
        gaps.append({
            'start': sorted_dates[i-1],
            'end': sorted_dates[i],
            'days': gap_days
        })

gaps.sort(key=lambda x: -x['days'])
print("\nTop 10 largest gaps:")
for g in gaps[:10]:
    print(f"  {g['days']} days: {g['start']} to {g['end']}")

# 6. Monthly breakdown
print("\n" + "-"*70)
print("6. MONTHLY MESSAGE COUNT (2025)")
print("-"*70)

monthly = Counter()
for m in messages:
    if m['datetime'].year == 2025:
        month_key = m['datetime'].strftime('%Y-%m')
        monthly[month_key] += 1

for month in sorted(monthly.keys()):
    count = monthly[month]
    bar = '█' * (count // 50)
    print(f"  {month}: {count:>5} {bar}")

print(f"\nTotal 2025 messages: {sum(monthly.values())}")

conn.close()

print("\n" + "="*70)
print("CONCLUSION")
print("="*70)
