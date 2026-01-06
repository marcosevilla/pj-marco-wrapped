#!/usr/bin/env python3
"""
Deep behavioral analysis of Marco's messaging patterns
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

conn = sqlite3.connect(MESSAGES_DB)
cursor = conn.cursor()

# Get all YOUR messages from 2025
print("Loading your messages from 2025...")
cursor.execute("""
SELECT
    datetime(m.date/1000000000 + 978307200, 'unixepoch', 'localtime') as dt,
    m.text,
    m.attributedBody,
    c.chat_identifier,
    c.display_name
FROM message m
JOIN chat_message_join cmj ON m.rowid = cmj.message_id
JOIN chat c ON cmj.chat_id = c.rowid
WHERE m.is_from_me = 1
  AND datetime(m.date/1000000000 + 978307200, 'unixepoch', 'localtime') >= '2025-01-01'
ORDER BY m.date
""")

messages = []
for row in cursor.fetchall():
    dt_str, text, attr_body, chat_id, display_name = row
    if not text and attr_body:
        text = extract_text_from_attributed_body(attr_body)
    if text and not is_reaction(text):
        messages.append({
            'datetime': dt_str,
            'text': text,
            'chat': display_name or chat_id,
            'month': dt_str[:7] if dt_str else None
        })

print(f"Loaded {len(messages):,} messages\n")

# Remove URLs for word analysis
url_pattern = re.compile(r'https?://\S+')

# Word analysis
print("="*70)
print("WORD & THEME ANALYSIS")
print("="*70)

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

all_words = Counter()
monthly_words = defaultdict(Counter)
question_count = 0
exclamation_count = 0

# Sentiment words
positive_words = {'love', 'happy', 'great', 'amazing', 'excited', 'fun', 'good',
                  'beautiful', 'awesome', 'wonderful', 'best', 'thank', 'thanks',
                  'hope', 'glad', 'perfect', 'nice', 'enjoy', 'proud', 'grateful'}
negative_words = {'sad', 'sorry', 'upset', 'angry', 'worried', 'stressed', 'tired',
                  'bad', 'hate', 'afraid', 'nervous', 'anxious', 'frustrated',
                  'annoyed', 'disappointed', 'miss', 'hard', 'difficult', 'busy'}
work_words = {'work', 'meeting', 'project', 'deadline', 'email', 'office', 'job',
              'busy', 'client', 'presentation', 'call', 'schedule', 'team'}
social_words = {'dinner', 'lunch', 'brunch', 'drinks', 'party', 'hangout', 'plans',
                'friends', 'weekend', 'tonight', 'tomorrow', 'birthday', 'wedding'}
relationship_words = {'love', 'miss', 'baby', 'babe', 'mama', 'mamaii', 'honey',
                      'together', 'us', 'date', 'anniversary', 'forever'}

sentiment_by_month = defaultdict(lambda: {'positive': 0, 'negative': 0})
themes_by_month = defaultdict(lambda: {'work': 0, 'social': 0, 'relationship': 0})

for msg in messages:
    text = msg['text']
    month = msg['month']

    # Count questions and exclamations
    if '?' in text:
        question_count += 1
    if '!' in text:
        exclamation_count += 1

    # Clean text for word analysis
    clean_text = url_pattern.sub('', text.lower())
    words = re.findall(r'[a-z]+', clean_text)

    for word in words:
        if word not in stop_words and len(word) > 2:
            all_words[word] += 1
            if month:
                monthly_words[month][word] += 1

            # Sentiment tracking
            if word in positive_words:
                sentiment_by_month[month]['positive'] += 1
            if word in negative_words:
                sentiment_by_month[month]['negative'] += 1

            # Theme tracking
            if word in work_words:
                themes_by_month[month]['work'] += 1
            if word in social_words:
                themes_by_month[month]['social'] += 1
            if word in relationship_words:
                themes_by_month[month]['relationship'] += 1

print("\n" + "-"*70)
print("YOUR MOST USED WORDS (2025)")
print("-"*70)
for word, count in all_words.most_common(40):
    print(f"  {word}: {count}")

print("\n" + "-"*70)
print("COMMUNICATION STYLE")
print("-"*70)
print(f"Questions asked (messages with '?'): {question_count}")
print(f"Exclamations (messages with '!'): {exclamation_count}")
print(f"Avg message length: {sum(len(m['text']) for m in messages) / len(messages):.1f} characters")

# Phrases and patterns
print("\n" + "-"*70)
print("COMMON PHRASES & EXPRESSIONS")
print("-"*70)

phrase_patterns = {
    'good morning': r'good morning',
    'good night': r'good night',
    'i love': r'i love',
    'thank you/thanks': r'thank you|thanks',
    'sorry': r'sorry|my bad',
    'miss you': r'miss you|miss u',
    'excited': r'excited|so excited|cant wait',
    'busy/swamped': r'busy|swamped|slammed',
    'tired': r'tired|exhausted|sleepy',
    'need to': r'need to|gotta|have to',
    'let me know': r'let me know|lmk',
    'on my way': r'on my way|omw',
}

phrase_counts = Counter()
for msg in messages:
    text_lower = msg['text'].lower()
    for phrase, pattern in phrase_patterns.items():
        if re.search(pattern, text_lower):
            phrase_counts[phrase] += 1

for phrase, count in phrase_counts.most_common():
    print(f"  \"{phrase}\": {count} times")

print("\n" + "-"*70)
print("MONTHLY SENTIMENT TREND")
print("-"*70)
for month in sorted(sentiment_by_month.keys()):
    pos = sentiment_by_month[month]['positive']
    neg = sentiment_by_month[month]['negative']
    total = pos + neg
    if total > 0:
        ratio = pos / total * 100
        pos_bar = '█' * int(ratio / 5)
        neg_bar = '░' * int((100 - ratio) / 5)
        print(f"  {month}: {pos_bar}{neg_bar} {ratio:.0f}% positive (pos:{pos}, neg:{neg})")

print("\n" + "-"*70)
print("MONTHLY THEMES")
print("-"*70)
for month in sorted(themes_by_month.keys()):
    t = themes_by_month[month]
    print(f"  {month}: Work:{t['work']:>3}  Social:{t['social']:>3}  Relationship:{t['relationship']:>3}")

# Late night messages analysis
print("\n" + "-"*70)
print("LATE NIGHT MESSAGING (12am-4am)")
print("-"*70)

late_night_msgs = [m for m in messages if m['datetime'] and 0 <= int(m['datetime'][11:13]) < 4]
print(f"Total late night messages: {len(late_night_msgs)}")

late_night_words = Counter()
for msg in late_night_msgs:
    clean_text = url_pattern.sub('', msg['text'].lower())
    words = re.findall(r'[a-z]+', clean_text)
    for word in words:
        if word not in stop_words and len(word) > 2:
            late_night_words[word] += 1

print("Most common late night words:")
for word, count in late_night_words.most_common(15):
    print(f"  {word}: {count}")

# Conversation distribution - who do you talk to most about what
print("\n" + "-"*70)
print("TOP CONTACTS BY THEME")
print("-"*70)

contact_themes = defaultdict(lambda: {'work': 0, 'social': 0, 'relationship': 0, 'total': 0})
for msg in messages:
    chat = msg['chat']
    text_lower = msg['text'].lower()
    contact_themes[chat]['total'] += 1

    words = set(re.findall(r'[a-z]+', text_lower))
    if words & work_words:
        contact_themes[chat]['work'] += 1
    if words & social_words:
        contact_themes[chat]['social'] += 1
    if words & relationship_words:
        contact_themes[chat]['relationship'] += 1

# Sort by total and show top 10
sorted_contacts = sorted(contact_themes.items(), key=lambda x: -x[1]['total'])[:15]
print(f"\n{'Contact':<35} {'Total':>6} {'Work':>6} {'Social':>6} {'Relat':>6}")
print("-" * 65)
for chat, themes in sorted_contacts:
    name = chat[:33] + '..' if len(chat) > 35 else chat
    print(f"{name:<35} {themes['total']:>6} {themes['work']:>6} {themes['social']:>6} {themes['relationship']:>6}")

conn.close()
print("\n" + "="*70)
