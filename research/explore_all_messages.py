#!/usr/bin/env python3
"""
Explore full iMessage history for behavioral analysis
"""

import sqlite3
import os
import re
from collections import Counter, defaultdict
from datetime import datetime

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
print("IMESSAGE HISTORY OVERVIEW")
print("="*70)

# Get total message count
cursor.execute("SELECT COUNT(*) FROM message")
total_messages = cursor.fetchone()[0]
print(f"\nTotal messages in database: {total_messages:,}")

# Get date range
cursor.execute("""
SELECT
    MIN(datetime(date/1000000000 + 978307200, 'unixepoch', 'localtime')),
    MAX(datetime(date/1000000000 + 978307200, 'unixepoch', 'localtime'))
FROM message
WHERE date > 0
""")
date_range = cursor.fetchone()
print(f"Date range: {date_range[0]} to {date_range[1]}")

# Get messages from 2025
cursor.execute("""
SELECT COUNT(*) FROM message
WHERE datetime(date/1000000000 + 978307200, 'unixepoch', 'localtime') >= '2025-01-01'
""")
messages_2025 = cursor.fetchone()[0]
print(f"Messages in 2025: {messages_2025:,}")

# Get conversation counts (top 20 by message count in 2025)
print("\n" + "-"*70)
print("TOP CONVERSATIONS (2025) - by message volume")
print("-"*70)

cursor.execute("""
SELECT
    c.chat_identifier,
    c.display_name,
    COUNT(*) as msg_count,
    SUM(CASE WHEN m.is_from_me = 1 THEN 1 ELSE 0 END) as sent,
    SUM(CASE WHEN m.is_from_me = 0 THEN 1 ELSE 0 END) as received
FROM message m
JOIN chat_message_join cmj ON m.rowid = cmj.message_id
JOIN chat c ON cmj.chat_id = c.rowid
WHERE datetime(m.date/1000000000 + 978307200, 'unixepoch', 'localtime') >= '2025-01-01'
GROUP BY c.chat_identifier
ORDER BY msg_count DESC
LIMIT 25
""")

print(f"\n{'Contact/Chat':<40} {'Total':>8} {'Sent':>8} {'Recv':>8}")
print("-" * 70)
conversations = cursor.fetchall()
for row in conversations:
    chat_id, display_name, total, sent, recv = row
    # Use display name if available, otherwise use chat_identifier
    name = display_name if display_name else chat_id
    # Truncate long names
    if len(name) > 38:
        name = name[:35] + "..."
    print(f"{name:<40} {total:>8} {sent:>8} {recv:>8}")

# Get YOUR message patterns (messages you sent)
print("\n" + "-"*70)
print("YOUR MESSAGING PATTERNS (messages YOU sent in 2025)")
print("-"*70)

cursor.execute("""
SELECT
    strftime('%H', datetime(m.date/1000000000 + 978307200, 'unixepoch', 'localtime')) as hour,
    COUNT(*) as count
FROM message m
WHERE m.is_from_me = 1
  AND datetime(m.date/1000000000 + 978307200, 'unixepoch', 'localtime') >= '2025-01-01'
GROUP BY hour
ORDER BY hour
""")

hourly = cursor.fetchall()
print("\nHourly distribution of YOUR messages:")
max_count = max(h[1] for h in hourly) if hourly else 1
for hour, count in hourly:
    bar = '█' * int(count / max_count * 30)
    print(f"  {hour}:00  {bar} {count}")

# Monthly trend
print("\nMonthly volume of YOUR messages:")
cursor.execute("""
SELECT
    strftime('%Y-%m', datetime(m.date/1000000000 + 978307200, 'unixepoch', 'localtime')) as month,
    COUNT(*) as count
FROM message m
WHERE m.is_from_me = 1
  AND datetime(m.date/1000000000 + 978307200, 'unixepoch', 'localtime') >= '2025-01-01'
GROUP BY month
ORDER BY month
""")

for month, count in cursor.fetchall():
    bar = '█' * (count // 200)
    print(f"  {month}: {count:>5} {bar}")

# Day of week
cursor.execute("""
SELECT
    CASE strftime('%w', datetime(m.date/1000000000 + 978307200, 'unixepoch', 'localtime'))
        WHEN '0' THEN 'Sunday'
        WHEN '1' THEN 'Monday'
        WHEN '2' THEN 'Tuesday'
        WHEN '3' THEN 'Wednesday'
        WHEN '4' THEN 'Thursday'
        WHEN '5' THEN 'Friday'
        WHEN '6' THEN 'Saturday'
    END as day,
    COUNT(*) as count
FROM message m
WHERE m.is_from_me = 1
  AND datetime(m.date/1000000000 + 978307200, 'unixepoch', 'localtime') >= '2025-01-01'
GROUP BY strftime('%w', datetime(m.date/1000000000 + 978307200, 'unixepoch', 'localtime'))
ORDER BY strftime('%w', datetime(m.date/1000000000 + 978307200, 'unixepoch', 'localtime'))
""")

print("\nDay of week distribution:")
for day, count in cursor.fetchall():
    bar = '█' * (count // 200)
    print(f"  {day:<12}: {count:>5} {bar}")

conn.close()
print("\n" + "="*70)
