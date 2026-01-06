#!/usr/bin/env python3
"""
Analyze 2024 messages and compare to 2025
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

def analyze_year(cursor, year):
    """Analyze a full year of messages"""

    print(f"\n{'='*70}")
    print(f"FULL ANALYSIS: {year}")
    print(f"{'='*70}")

    # Get all messages from this year
    cursor.execute(f"""
        SELECT
            datetime(m.date/1000000000 + 978307200, 'unixepoch', 'localtime') as dt,
            m.text,
            m.attributedBody,
            m.is_from_me,
            c.chat_identifier,
            c.display_name
        FROM message m
        JOIN chat_message_join cmj ON m.rowid = cmj.message_id
        JOIN chat c ON cmj.chat_id = c.rowid
        WHERE datetime(m.date/1000000000 + 978307200, 'unixepoch', 'localtime') >= '{year}-01-01'
          AND datetime(m.date/1000000000 + 978307200, 'unixepoch', 'localtime') < '{year+1}-01-01'
        ORDER BY m.date
    """)

    all_messages = []
    your_messages = []

    for row in cursor.fetchall():
        dt_str, text, attr_body, is_from_me, chat_id, display_name = row
        if not text and attr_body:
            text = extract_text_from_attributed_body(attr_body)
        if text and not is_reaction(text):
            msg = {
                'datetime': dt_str,
                'text': text,
                'is_from_me': is_from_me,
                'chat': display_name or chat_id,
                'month': dt_str[:7] if dt_str else None,
                'hour': int(dt_str[11:13]) if dt_str else None
            }
            all_messages.append(msg)
            if is_from_me:
                your_messages.append(msg)

    print(f"\nTotal messages: {len(all_messages):,}")
    print(f"Your messages: {len(your_messages):,} ({len(your_messages)/len(all_messages)*100:.1f}%)")

    # Top conversations
    print(f"\n{'-'*70}")
    print("TOP CONVERSATIONS")
    print(f"{'-'*70}")

    conv_counts = defaultdict(lambda: {'total': 0, 'sent': 0, 'recv': 0})
    for msg in all_messages:
        conv_counts[msg['chat']]['total'] += 1
        if msg['is_from_me']:
            conv_counts[msg['chat']]['sent'] += 1
        else:
            conv_counts[msg['chat']]['recv'] += 1

    sorted_convs = sorted(conv_counts.items(), key=lambda x: -x[1]['total'])[:15]
    print(f"\n{'Contact':<40} {'Total':>8} {'Sent':>8} {'Recv':>8}")
    print("-" * 70)
    for chat, counts in sorted_convs:
        name = chat[:38] + '..' if len(chat) > 40 else chat
        print(f"{name:<40} {counts['total']:>8} {counts['sent']:>8} {counts['recv']:>8}")

    # Hourly distribution
    print(f"\n{'-'*70}")
    print("HOURLY DISTRIBUTION (Your Messages)")
    print(f"{'-'*70}")

    hourly = Counter(msg['hour'] for msg in your_messages if msg['hour'] is not None)
    max_hour = max(hourly.values()) if hourly else 1
    for hour in range(24):
        count = hourly.get(hour, 0)
        bar = '█' * int(count / max_hour * 30)
        print(f"  {hour:02d}:00  {bar} {count}")

    # Monthly distribution
    print(f"\n{'-'*70}")
    print("MONTHLY DISTRIBUTION (Your Messages)")
    print(f"{'-'*70}")

    monthly = Counter(msg['month'] for msg in your_messages if msg['month'])
    for month in sorted(monthly.keys()):
        count = monthly[month]
        bar = '█' * (count // 100)
        print(f"  {month}: {count:>5} {bar}")

    # Word analysis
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
                  'tho', 'rn', 'lmao', 'omg', 'bc', 'idk', 'nah', 'yea', 'yup', 'yep',
                  'loved', 'liked', 'laughed', 'emphasized', 'imageii', 'reacted'}

    all_words = Counter()
    questions = 0
    exclamations = 0
    sorry_count = 0
    love_count = 0
    thank_count = 0

    positive_words = {'love', 'happy', 'great', 'amazing', 'excited', 'fun', 'good',
                      'beautiful', 'awesome', 'wonderful', 'best', 'thank', 'thanks',
                      'hope', 'glad', 'perfect', 'nice', 'enjoy', 'proud', 'grateful'}
    negative_words = {'sad', 'sorry', 'upset', 'angry', 'worried', 'stressed', 'tired',
                      'bad', 'hate', 'afraid', 'nervous', 'anxious', 'frustrated',
                      'annoyed', 'disappointed', 'miss', 'hard', 'difficult', 'busy'}

    positive_count = 0
    negative_count = 0
    monthly_sentiment = defaultdict(lambda: {'pos': 0, 'neg': 0})

    for msg in your_messages:
        text = msg['text']
        text_lower = text.lower()
        month = msg['month']

        if '?' in text:
            questions += 1
        if '!' in text:
            exclamations += 1
        if 'sorry' in text_lower:
            sorry_count += 1
        if 'love' in text_lower:
            love_count += 1
        if 'thank' in text_lower:
            thank_count += 1

        clean_text = url_pattern.sub('', text_lower)
        words = re.findall(r'[a-z]+', clean_text)

        for word in words:
            if word not in stop_words and len(word) > 2:
                all_words[word] += 1
                if word in positive_words:
                    positive_count += 1
                    if month:
                        monthly_sentiment[month]['pos'] += 1
                if word in negative_words:
                    negative_count += 1
                    if month:
                        monthly_sentiment[month]['neg'] += 1

    print(f"\n{'-'*70}")
    print("TOP WORDS")
    print(f"{'-'*70}")
    for word, count in all_words.most_common(30):
        print(f"  {word}: {count}")

    print(f"\n{'-'*70}")
    print("COMMUNICATION METRICS")
    print(f"{'-'*70}")
    print(f"Questions asked: {questions} ({questions/len(your_messages)*100:.1f}%)")
    print(f"Exclamations: {exclamations} ({exclamations/len(your_messages)*100:.1f}%)")
    print(f"'Sorry' mentions: {sorry_count}")
    print(f"'Love' mentions: {love_count}")
    print(f"'Thank' mentions: {thank_count}")
    print(f"Avg message length: {sum(len(m['text']) for m in your_messages)/len(your_messages):.1f} chars")

    # Overall sentiment
    total_sentiment = positive_count + negative_count
    positivity = positive_count / total_sentiment * 100 if total_sentiment > 0 else 0
    print(f"\nOverall positivity: {positivity:.1f}%")

    print(f"\n{'-'*70}")
    print("MONTHLY SENTIMENT")
    print(f"{'-'*70}")
    for month in sorted(monthly_sentiment.keys()):
        pos = monthly_sentiment[month]['pos']
        neg = monthly_sentiment[month]['neg']
        total = pos + neg
        if total > 0:
            ratio = pos / total * 100
            print(f"  {month}: {ratio:.0f}% positive (pos:{pos}, neg:{neg})")

    # Return data for comparison
    return {
        'year': year,
        'total_messages': len(all_messages),
        'your_messages': len(your_messages),
        'questions': questions,
        'exclamations': exclamations,
        'sorry_count': sorry_count,
        'love_count': love_count,
        'thank_count': thank_count,
        'avg_length': sum(len(m['text']) for m in your_messages)/len(your_messages),
        'positivity': positivity,
        'top_words': all_words.most_common(50),
        'top_convos': sorted_convs[:10],
        'monthly': monthly,
        'hourly': hourly,
        'monthly_sentiment': dict(monthly_sentiment)
    }

conn = sqlite3.connect(MESSAGES_DB)
cursor = conn.cursor()

# Analyze both years
data_2024 = analyze_year(cursor, 2024)
data_2025 = analyze_year(cursor, 2025)

# Comparison
print(f"\n{'='*70}")
print("YEAR-OVER-YEAR COMPARISON: 2024 vs 2025")
print(f"{'='*70}")

print(f"\n{'-'*70}")
print("VOLUME & ENGAGEMENT")
print(f"{'-'*70}")
print(f"{'Metric':<30} {'2024':>15} {'2025':>15} {'Change':>15}")
print("-" * 75)

metrics = [
    ('Total messages', data_2024['total_messages'], data_2025['total_messages']),
    ('Your messages', data_2024['your_messages'], data_2025['your_messages']),
    ('Questions asked', data_2024['questions'], data_2025['questions']),
    ('Exclamations', data_2024['exclamations'], data_2025['exclamations']),
    ('"Sorry" mentions', data_2024['sorry_count'], data_2025['sorry_count']),
    ('"Love" mentions', data_2024['love_count'], data_2025['love_count']),
    ('"Thank" mentions', data_2024['thank_count'], data_2025['thank_count']),
]

for name, v2024, v2025 in metrics:
    change = v2025 - v2024
    pct = (change / v2024 * 100) if v2024 > 0 else 0
    sign = '+' if change > 0 else ''
    print(f"{name:<30} {v2024:>15,} {v2025:>15,} {sign}{change:>+10,} ({pct:+.1f}%)")

print(f"\n{'Avg message length':<30} {data_2024['avg_length']:>15.1f} {data_2025['avg_length']:>15.1f} {data_2025['avg_length']-data_2024['avg_length']:>+15.1f}")
print(f"{'Positivity score':<30} {data_2024['positivity']:>14.1f}% {data_2025['positivity']:>14.1f}% {data_2025['positivity']-data_2024['positivity']:>+14.1f}%")

# Top conversations comparison
print(f"\n{'-'*70}")
print("TOP CONVERSATIONS COMPARISON")
print(f"{'-'*70}")

conv_2024 = {c[0]: c[1]['total'] for c in data_2024['top_convos']}
conv_2025 = {c[0]: c[1]['total'] for c in data_2025['top_convos']}
all_top_convos = set(conv_2024.keys()) | set(conv_2025.keys())

print(f"\n{'Contact':<35} {'2024':>10} {'2025':>10} {'Change':>12}")
print("-" * 70)
for conv in sorted(all_top_convos, key=lambda x: -(conv_2024.get(x, 0) + conv_2025.get(x, 0))):
    v24 = conv_2024.get(conv, 0)
    v25 = conv_2025.get(conv, 0)
    change = v25 - v24
    name = conv[:33] + '..' if len(conv) > 35 else conv
    sign = '+' if change > 0 else ''
    print(f"{name:<35} {v24:>10,} {v25:>10,} {sign}{change:>+10,}")

# Word comparison
print(f"\n{'-'*70}")
print("VOCABULARY SHIFTS")
print(f"{'-'*70}")

words_2024 = dict(data_2024['top_words'])
words_2025 = dict(data_2025['top_words'])

# Words that increased most
print("\nWords used MORE in 2025:")
increases = []
for word, count_25 in words_2025.items():
    count_24 = words_2024.get(word, 0)
    if count_25 > count_24 and count_25 > 50:
        increases.append((word, count_24, count_25, count_25 - count_24))
increases.sort(key=lambda x: -x[3])
for word, c24, c25, diff in increases[:15]:
    print(f"  {word}: {c24} → {c25} (+{diff})")

print("\nWords used LESS in 2025:")
decreases = []
for word, count_24 in words_2024.items():
    count_25 = words_2025.get(word, 0)
    if count_24 > count_25 and count_24 > 50:
        decreases.append((word, count_24, count_25, count_24 - count_25))
decreases.sort(key=lambda x: -x[3])
for word, c24, c25, diff in decreases[:15]:
    print(f"  {word}: {c24} → {c25} (-{diff})")

# New words in top 50 for 2025
new_words = set(words_2025.keys()) - set(words_2024.keys())
if new_words:
    print("\nNew frequent words in 2025 (not in 2024 top 50):")
    for word in sorted(new_words, key=lambda x: -words_2025.get(x, 0))[:10]:
        print(f"  {word}: {words_2025[word]}")

conn.close()
print(f"\n{'='*70}")
