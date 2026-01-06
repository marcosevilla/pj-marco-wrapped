#!/usr/bin/env python3
"""
Verification script for 2025 Wrapped stats
Properly filters URLs, validates word counts, emoji counts, and reactions
"""

import re
from collections import Counter, defaultdict
from datetime import datetime

INPUT_FILE = '/Users/marcosevilla/Claude-Projects/pj-marco-wrapped/research/stats/conversation_2024_2025.txt'

def load_messages():
    """Load messages from the text file"""
    messages = []
    current_date = None

    with open(INPUT_FILE, 'r', encoding='utf-8') as f:
        for line in f:
            line = line.strip()

            # Date header
            if line.startswith('=') and len(line) > 10:
                continue
            if re.match(r'^\d{4}-\d{2}-\d{2}$', line):
                current_date = line
                continue

            # Message line
            match = re.match(r'\[(\d{2}:\d{2})\] (You|PJ): (.+)', line)
            if match and current_date:
                time, sender, text = match.groups()
                timestamp = f"{current_date} {time}"
                messages.append({
                    'timestamp': timestamp,
                    'sender': sender,
                    'text': text,
                    'is_from_me': sender == 'You'
                })

    return messages

def remove_urls(text):
    """Remove URLs from text"""
    # Remove full URLs
    text = re.sub(r'https?://\S+', '', text)
    # Remove partial URLs
    text = re.sub(r'www\.\S+', '', text)
    # Remove common URL fragments
    text = re.sub(r'\b(com|org|net|io|app|me|co)\b', '', text)
    return text

def is_reaction(text):
    """Check if message is a reaction"""
    reaction_patterns = [
        r'^Loved "',
        r'^Liked "',
        r'^Laughed at "',
        r'^Emphasized "',
        r'^Questioned "',
        r'^Disliked "',
        r'^Loved an image',
        r'^Liked an image',
        r'^Laughed at an image',
        r'^Emphasized an image',
        r'^Loved a ',
        r'^Liked a ',
        r'^Disliked \d+ GamePigeon',
    ]
    for pattern in reaction_patterns:
        if re.match(pattern, text):
            return True
    return False

def get_reaction_type(text):
    """Get the type of reaction"""
    if text.startswith('Loved'):
        return 'Loved'
    elif text.startswith('Liked'):
        return 'Liked'
    elif text.startswith('Laughed'):
        return 'Laughed'
    elif text.startswith('Emphasized'):
        return 'Emphasized'
    elif text.startswith('Questioned'):
        return 'Questioned'
    elif text.startswith('Disliked'):
        return 'Disliked'
    return None

def analyze_words(messages, year=2025):
    """Analyze words with proper URL filtering"""
    # Filter to year and exclude reactions
    msgs = [m for m in messages
            if m['timestamp'].startswith(str(year))
            and not is_reaction(m['text'])]

    stop_words = {
        'the', 'a', 'an', 'is', 'it', 'to', 'of', 'and', 'in', 'that', 'for',
        'on', 'with', 'as', 'at', 'by', 'this', 'be', 'are', 'was', 'were',
        'been', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would',
        'could', 'should', 'may', 'might', 'can', 'just', 'so', 'up', 'out',
        'if', 'about', 'into', 'your', 'my', 'me', 'you', 'we', 'they', 'he',
        'she', 'its', 'his', 'her', 'their', 'our', 'but', 'or', 'not', 'no',
        'yes', 'all', 'from', 'what', 'when', 'where', 'how', 'who', 'which',
        'there', 'here', 'them', 'him', 'us', 'i', 'im', "i'm", 'like', 'get',
        'got', 'going', 'go', 'gonna', 'dont', "don't", 'know', 'too', 'want',
        'yeah', 'okay', 'ok', 'oh', 'lol', 'haha', 'now', 'then', 'than',
        'more', 'some', 'any', 'only', 'very', 'really', 'still', 'also',
        'back', 'much', 'even', 'well', 'way', 'new', 'one', 'two', 'first',
        'last', 'good', 'see', 'make', 'made', 'let', 'thing', 'things',
        'being', 'same', 'other', 'take', 'come', 'over', 'after', 'before',
        'right', 'think', 'thought', 'feel', 'because', 'why', 'say', 'said',
        'something', 'through', 'been', 'those', 'these', 'while', 'each',
        'own', 'both', 'does', 'done', 'during', 'ur', 'ya', 'tho', 'rn',
        'gonna', 'wanna', 'gotta', 'kinda', 'sorta', 'bc', 'cuz', 'idk',
        'lmao', 'omg', 'omfg', 'brb', 'btw', 'ngl', 'tbh', 'imo', 'fyi',
        'lmk', 'nvm', 'asap', 'ty', 'np', 'yw', 'jk', 'lmfao', 'smh', 'ik',
        # URL fragments that might slip through
        'http', 'https', 'www', 'com', 'org', 'net', 'io', 'app', 'co',
        'status', 'utm', 'source', 'share', 'ref', 'id', 'user', 'code',
    }

    you_words = Counter()
    pj_words = Counter()

    for m in msgs:
        # Remove URLs first
        clean_text = remove_urls(m['text'])
        # Extract words (minimum 3 chars to avoid fragments)
        words = re.findall(r'\b[a-zA-Z]{3,}\b', clean_text.lower())
        words = [w for w in words if w not in stop_words and len(w) >= 3]

        if m['is_from_me']:
            you_words.update(words)
        else:
            pj_words.update(words)

    return you_words, pj_words

def analyze_emojis(messages, year=2025):
    """Analyze emojis properly"""
    msgs = [m for m in messages
            if m['timestamp'].startswith(str(year))
            and not is_reaction(m['text'])]

    # Comprehensive emoji pattern
    emoji_pattern = re.compile("["
        "\U0001F600-\U0001F64F"  # emoticons
        "\U0001F300-\U0001F5FF"  # symbols & pictographs
        "\U0001F680-\U0001F6FF"  # transport & map
        "\U0001F900-\U0001F9FF"  # supplemental
        "\U0001FA00-\U0001FAFF"  # extended
        "\U00002600-\U000026FF"  # misc symbols
        "\U00002700-\U000027BF"  # dingbats
        "\U0001F1E0-\U0001F1FF"  # flags
        "]+", flags=re.UNICODE)

    you_emojis = Counter()
    pj_emojis = Counter()

    for m in msgs:
        # Remove URLs first to avoid counting encoded characters
        clean_text = remove_urls(m['text'])
        emojis = emoji_pattern.findall(clean_text)

        if m['is_from_me']:
            you_emojis.update(emojis)
        else:
            pj_emojis.update(emojis)

    return you_emojis, pj_emojis

def analyze_reactions(messages, year=2025):
    """Count reactions properly"""
    msgs = [m for m in messages if m['timestamp'].startswith(str(year))]

    you_reactions = defaultdict(int)
    pj_reactions = defaultdict(int)

    for m in msgs:
        rtype = get_reaction_type(m['text'])
        if rtype:
            if m['is_from_me']:
                you_reactions[rtype] += 1
            else:
                pj_reactions[rtype] += 1

    return dict(you_reactions), dict(pj_reactions)

def analyze_hearts(messages, year=2025):
    """Count heart emojis specifically"""
    msgs = [m for m in messages
            if m['timestamp'].startswith(str(year))
            and not is_reaction(m['text'])]

    heart_pattern = re.compile(r'[❤️💕💖💗💘💝💞💓💟🖤🤍🧡💛💚💙💜🤎🩷🩵🩶♥️🫶🫶🏽❤]')

    you_hearts = 0
    pj_hearts = 0

    for m in msgs:
        clean_text = remove_urls(m['text'])
        count = len(heart_pattern.findall(clean_text))
        if m['is_from_me']:
            you_hearts += count
        else:
            pj_hearts += count

    return you_hearts, pj_hearts

def count_phrases(messages, year=2025):
    """Count specific phrases"""
    msgs = [m for m in messages
            if m['timestamp'].startswith(str(year))
            and not is_reaction(m['text'])]

    phrases = {
        'i love you': {'you': 0, 'pj': 0},
        'good morning': {'you': 0, 'pj': 0},
        'good night': {'you': 0, 'pj': 0},
        'thank you': {'you': 0, 'pj': 0},
        'miss you': {'you': 0, 'pj': 0},
    }

    for m in msgs:
        text = m['text'].lower()
        for phrase in phrases:
            if phrase in text:
                key = 'you' if m['is_from_me'] else 'pj'
                phrases[phrase][key] += 1

    return phrases

def main():
    print("Loading messages...")
    messages = load_messages()
    print(f"Total messages loaded: {len(messages)}")

    # Filter to 2025
    msgs_2025 = [m for m in messages if m['timestamp'].startswith('2025')]
    print(f"2025 messages: {len(msgs_2025)}")

    # Count non-reaction messages
    non_reaction_msgs = [m for m in msgs_2025 if not is_reaction(m['text'])]
    print(f"2025 non-reaction messages: {len(non_reaction_msgs)}")

    you_msgs = [m for m in non_reaction_msgs if m['is_from_me']]
    pj_msgs = [m for m in non_reaction_msgs if not m['is_from_me']]
    print(f"  You sent: {len(you_msgs)}")
    print(f"  PJ sent: {len(pj_msgs)}")

    print("\n" + "="*60)
    print("WORD ANALYSIS (URLs filtered)")
    print("="*60)

    you_words, pj_words = analyze_words(messages, 2025)

    print("\nYOUR TOP 15 WORDS:")
    for word, count in you_words.most_common(15):
        print(f"  {word}: {count}")

    print("\nPJ'S TOP 15 WORDS:")
    for word, count in pj_words.most_common(15):
        print(f"  {word}: {count}")

    print("\n" + "="*60)
    print("EMOJI ANALYSIS")
    print("="*60)

    you_emojis, pj_emojis = analyze_emojis(messages, 2025)

    print(f"\nTotal emojis - You: {sum(you_emojis.values())}, PJ: {sum(pj_emojis.values())}")

    print("\nYOUR TOP 10 EMOJIS:")
    for emoji, count in you_emojis.most_common(10):
        print(f"  {emoji}: {count}")

    print("\nPJ'S TOP 10 EMOJIS:")
    for emoji, count in pj_emojis.most_common(10):
        print(f"  {emoji}: {count}")

    you_hearts, pj_hearts = analyze_hearts(messages, 2025)
    print(f"\nHeart emojis - You: {you_hearts}, PJ: {pj_hearts}")

    print("\n" + "="*60)
    print("REACTIONS ANALYSIS")
    print("="*60)

    you_reactions, pj_reactions = analyze_reactions(messages, 2025)

    print("\nYOUR REACTIONS GIVEN:")
    for rtype, count in sorted(you_reactions.items(), key=lambda x: -x[1]):
        print(f"  {rtype}: {count}")
    print(f"  TOTAL: {sum(you_reactions.values())}")

    print("\nPJ'S REACTIONS GIVEN:")
    for rtype, count in sorted(pj_reactions.items(), key=lambda x: -x[1]):
        print(f"  {rtype}: {count}")
    print(f"  TOTAL: {sum(pj_reactions.values())}")

    print("\n" + "="*60)
    print("PHRASE ANALYSIS")
    print("="*60)

    phrases = count_phrases(messages, 2025)
    for phrase, counts in phrases.items():
        print(f'"{phrase}": You {counts["you"]}x, PJ {counts["pj"]}x')

    print("\n" + "="*60)
    print("SIGNATURE WORDS")
    print("="*60)

    print("\nWords YOU use more (3x+ ratio):")
    for word, count in you_words.most_common(100):
        pj_count = pj_words.get(word, 0)
        if count > 15 and (pj_count == 0 or count / max(pj_count, 1) >= 3):
            ratio = count / max(pj_count, 1)
            print(f"  {word}: {count} vs {pj_count} ({ratio:.1f}x)")

    print("\nWords PJ uses more (3x+ ratio):")
    for word, count in pj_words.most_common(100):
        you_count = you_words.get(word, 0)
        if count > 15 and (you_count == 0 or count / max(you_count, 1) >= 3):
            ratio = count / max(you_count, 1)
            print(f"  {word}: {count} vs {you_count} ({ratio:.1f}x)")

if __name__ == '__main__':
    main()
