#!/usr/bin/env python3
"""
Analyze specific group chats: family and childhood friends
"""

import sqlite3
import os
import re
from collections import Counter, defaultdict
from datetime import datetime

MESSAGES_DB = os.path.expanduser('~/Library/Messages/chat.db')

def extract_text_from_attributed_body(attributed_body):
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

def is_reaction(text):
    if not text:
        return True
    curly_quote = '\u201c'
    reaction_starts = [
        f'Loved {curly_quote}', f'Liked {curly_quote}', f'Laughed at {curly_quote}',
        f'Emphasized {curly_quote}', f'Questioned {curly_quote}', f'Disliked {curly_quote}',
        'Loved "', 'Liked "', 'Laughed at "', 'Emphasized "', 'Questioned "', 'Disliked "'
    ]
    return any(text.startswith(r) for r in reaction_starts)

def analyze_chat(cursor, chat_name_pattern, label):
    """Analyze a specific chat by name pattern"""

    # Find the chat
    cursor.execute("""
        SELECT c.rowid, c.chat_identifier, c.display_name
        FROM chat c
        WHERE c.display_name LIKE ? OR c.chat_identifier LIKE ?
    """, (f'%{chat_name_pattern}%', f'%{chat_name_pattern}%'))

    chats = cursor.fetchall()
    if not chats:
        print(f"No chat found matching '{chat_name_pattern}'")
        return

    chat_ids = [c[0] for c in chats]
    chat_display = chats[0][1] if chats[0][2] is None else chats[0][2]

    print(f"\n{'='*70}")
    print(f"ANALYSIS: {label}")
    print(f"Chat: {chat_display}")
    print(f"{'='*70}")

    # Get all messages from this chat (2025)
    placeholders = ','.join(['?'] * len(chat_ids))
    cursor.execute(f"""
        SELECT
            datetime(m.date/1000000000 + 978307200, 'unixepoch', 'localtime') as dt,
            m.text,
            m.attributedBody,
            m.is_from_me
        FROM message m
        JOIN chat_message_join cmj ON m.rowid = cmj.message_id
        WHERE cmj.chat_id IN ({placeholders})
          AND datetime(m.date/1000000000 + 978307200, 'unixepoch', 'localtime') >= '2025-01-01'
        ORDER BY m.date
    """, chat_ids)

    messages = []
    your_messages = []

    for row in cursor.fetchall():
        dt_str, text, attr_body, is_from_me = row
        if not text and attr_body:
            text = extract_text_from_attributed_body(attr_body)
        if text and not is_reaction(text):
            msg = {'datetime': dt_str, 'text': text, 'is_from_me': is_from_me}
            messages.append(msg)
            if is_from_me:
                your_messages.append(msg)

    print(f"\nTotal messages in 2025: {len(messages)}")
    print(f"Your messages: {len(your_messages)} ({len(your_messages)/len(messages)*100:.0f}%)")

    # Your word analysis
    url_pattern = re.compile(r'https?://\S+')
    stop_words = {'the', 'a', 'an', 'is', 'it', 'to', 'and', 'of', 'in', 'for', 'on',
                  'that', 'this', 'with', 'you', 'be', 'are', 'was', 'were', 'been',
                  'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'could',
                  'should', 'may', 'might', 'can', 'not', 'no', 'yes', 'but', 'or',
                  'if', 'so', 'just', 'like', 'im', 'its', 'dont', 'i', 'me', 'my',
                  'we', 'us', 'our', 'he', 'she', 'they', 'them', 'his', 'her', 'their',
                  'at', 'from', 'up', 'out', 'about', 'into', 'over', 'after', 'all',
                  'also', 'get', 'got', 'go', 'going', 'went', 'come', 'came', 'know',
                  'think', 'see', 'want', 'way', 'make', 'made', 'take', 'how', 'when',
                  'what', 'where', 'who', 'which', 'why', 'there', 'here', 'now', 'then',
                  'than', 'too', 'very', 'more', 'some', 'any', 'only', 'other', 'new',
                  'good', 'well', 'much', 'even', 'back', 'still', 'really', 'being',
                  'let', 'gonna', 'yeah', 'oh', 'ok', 'lol', 'haha', 'ya', 'ur', 'u',
                  'tho', 'rn', 'lmao', 'omg', 'bc', 'idk', 'nah', 'yea', 'yup', 'yep'}

    your_words = Counter()
    questions = 0
    exclamations = 0
    sorry_count = 0
    love_count = 0

    for msg in your_messages:
        text = msg['text']
        text_lower = text.lower()

        if '?' in text:
            questions += 1
        if '!' in text:
            exclamations += 1
        if 'sorry' in text_lower:
            sorry_count += 1
        if 'love' in text_lower:
            love_count += 1

        clean_text = url_pattern.sub('', text_lower)
        words = re.findall(r'[a-z]+', clean_text)
        for word in words:
            if word not in stop_words and len(word) > 2:
                your_words[word] += 1

    print(f"\n--- YOUR COMMUNICATION STYLE ---")
    print(f"Questions: {questions} ({questions/len(your_messages)*100:.1f}%)")
    print(f"Exclamations: {exclamations} ({exclamations/len(your_messages)*100:.1f}%)")
    print(f"'Sorry' mentions: {sorry_count}")
    print(f"'Love' mentions: {love_count}")
    print(f"Avg message length: {sum(len(m['text']) for m in your_messages)/len(your_messages):.1f} chars")

    print(f"\n--- YOUR TOP WORDS ---")
    for word, count in your_words.most_common(20):
        print(f"  {word}: {count}")

    # Monthly activity
    print(f"\n--- MONTHLY ACTIVITY ---")
    monthly = defaultdict(int)
    for msg in your_messages:
        if msg['datetime']:
            month = msg['datetime'][:7]
            monthly[month] += 1

    for month in sorted(monthly.keys()):
        bar = '█' * (monthly[month] // 5)
        print(f"  {month}: {monthly[month]:>3} {bar}")

    # Sample recent messages (your messages only)
    print(f"\n--- SAMPLE OF YOUR RECENT MESSAGES ---")
    recent = [m for m in your_messages if m['datetime'] and m['datetime'] >= '2025-11-01'][-15:]
    for msg in recent:
        text_preview = msg['text'][:70] + '...' if len(msg['text']) > 70 else msg['text']
        print(f"  [{msg['datetime'][5:10]}] {text_preview}")

    return your_messages

conn = sqlite3.connect(MESSAGES_DB)
cursor = conn.cursor()

# Analyze each chat
print("\n" + "="*70)
print("COMPARING MARCOS ACROSS DIFFERENT RELATIONSHIPS")
print("="*70)

# Family chats
fam_msgs = analyze_chat(cursor, "sevilla fam", "FAMILY: Sevilla Fam Bam")
kauai_msgs = analyze_chat(cursor, "kauai", "FAMILY: Kauai (Family Trip Chat)")

# Childhood friends
showgirl_msgs = analyze_chat(cursor, "Showgirl", "CHILDHOOD FRIENDS: The Life of a Showgirl")

# Also analyze Cidney for comparison
cidney_msgs = analyze_chat(cursor, "+12068176554", "BEST FRIEND: Cidney")

# Also PJ for contrast
pj_msgs = analyze_chat(cursor, "+13107452188", "PARTNER: PJ")

conn.close()

print("\n" + "="*70)
print("CROSS-CHAT COMPARISON SUMMARY")
print("="*70)
