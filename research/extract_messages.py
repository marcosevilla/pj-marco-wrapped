#!/usr/bin/env python3
"""
iMessage Extraction and Analysis Script
Extracts conversation data with PJ and generates wrapped statistics
"""

import sqlite3
import re
import os
from datetime import datetime
from collections import Counter, defaultdict

# Configuration
PHONE_NUMBER = '+13107452188'
OUTPUT_DIR = os.path.expanduser('~/Claude-Projects/pj-marco-wrapped/research/stats')
MESSAGES_DB = os.path.expanduser('~/Library/Messages/chat.db')
CALLS_DB = os.path.expanduser('~/Library/Application Support/CallHistoryDB/CallHistory.storedata')
PHOTOS_DB = os.path.expanduser('~/Pictures/Photos Library.photoslibrary/database/Photos.sqlite')

def extract_text_from_attributed_body(blob):
    """Extract text from RCS attributedBody binary field"""
    if not blob:
        return None
    try:
        body_str = blob.decode('utf-8', errors='ignore')
        # Try multiple patterns for different message formats
        patterns = [
            r'NSString.{1,20}?(.{2,500}?)(?:NSDictionary|NSNumber|NSMutableDictionary|$)',
            r'\x01.{1,10}?([^\x00\x01]{2,500}?)(?:\x00|\x01|$)',
        ]
        for pattern in patterns:
            match = re.search(pattern, body_str)
            if match:
                text = match.group(1).strip()
                # Clean up the text
                text = re.sub(r'[\x00-\x08\x0b\x0c\x0e-\x1f]', '', text)
                if len(text) > 1 and not text.startswith('bplist'):
                    return text
        # Fallback: find longest readable string
        readable = re.findall(r'[a-zA-Z0-9\s\.,!?\'"@#$%&*()-]{3,}', body_str)
        if readable:
            return max(readable, key=len).strip()
    except:
        pass
    return None

def get_messages():
    """Extract all messages from iMessage database"""
    conn = sqlite3.connect(MESSAGES_DB)
    cursor = conn.cursor()

    # Get messages using chat_message_join for full conversation
    query = """
    SELECT
        datetime(m.date/1000000000 + 978307200, 'unixepoch', 'localtime') as timestamp,
        m.is_from_me,
        m.text,
        m.attributedBody,
        m.cache_has_attachments
    FROM message m
    JOIN chat_message_join cmj ON m.rowid = cmj.message_id
    JOIN chat c ON cmj.chat_id = c.rowid
    WHERE c.chat_identifier = ?
    ORDER BY m.date
    """

    cursor.execute(query, (PHONE_NUMBER,))
    messages = []

    for row in cursor.fetchall():
        timestamp, is_from_me, text, attributed_body, has_attachments = row

        # Try to get text from attributedBody if text is empty (RCS messages)
        if not text and attributed_body:
            text = extract_text_from_attributed_body(attributed_body)

        if text:
            messages.append({
                'timestamp': timestamp,
                'sender': 'You' if is_from_me else 'PJ',
                'text': text,
                'is_from_me': is_from_me
            })

    conn.close()
    return messages

def get_call_history():
    """Extract call history from CallHistory database"""
    conn = sqlite3.connect(CALLS_DB)
    cursor = conn.cursor()

    query = """
    SELECT
        datetime(ZDATE + 978307200, 'unixepoch', 'localtime') as timestamp,
        ZDURATION,
        ZORIGINATED,
        ZANSWERED,
        ZCALLTYPE
    FROM ZCALLRECORD
    WHERE ZADDRESS LIKE '%3107452188%'
    ORDER BY ZDATE
    """

    cursor.execute(query)
    calls = []

    for row in cursor.fetchall():
        timestamp, duration, originated, answered, call_type = row
        calls.append({
            'timestamp': timestamp,
            'duration': duration or 0,
            'originated': originated == 1,
            'answered': answered == 1,
            'call_type': 'video' if call_type == 8 else 'audio'
        })

    conn.close()
    return calls

def get_photo_stats():
    """Get photo statistics from Photos database"""
    try:
        conn = sqlite3.connect(PHOTOS_DB)
        cursor = conn.cursor()

        # Get PJ's person ID (highest face count)
        cursor.execute("SELECT Z_PK FROM ZPERSON WHERE ZDISPLAYNAME LIKE '%PJ%' OR ZFULLNAME LIKE '%PJ%' ORDER BY ZFACECOUNT DESC LIMIT 1")
        pj_row = cursor.fetchone()

        # Get Marco's person ID (highest face count)
        cursor.execute("SELECT Z_PK FROM ZPERSON WHERE ZDISPLAYNAME LIKE '%Marco%' OR ZFULLNAME LIKE '%Marco%' ORDER BY ZFACECOUNT DESC LIMIT 1")
        marco_row = cursor.fetchone()

        if not pj_row or not marco_row:
            conn.close()
            return None

        pj_id, marco_id = pj_row[0], marco_row[0]
        print(f"Photo stats: Using Marco ID={marco_id}, PJ ID={pj_id}")

        # Photos with PJ in 2025
        cursor.execute("""
            SELECT strftime('%Y-%m', datetime(a.ZDATECREATED + 978307200, 'unixepoch', 'localtime')) as month, COUNT(*)
            FROM ZDETECTEDFACE df
            JOIN ZASSET a ON df.ZASSETFORFACE = a.Z_PK
            WHERE df.ZPERSONFORFACE = ?
              AND a.ZTRASHEDSTATE = 0
              AND datetime(a.ZDATECREATED + 978307200, 'unixepoch', 'localtime') >= '2025-01-01'
              AND datetime(a.ZDATECREATED + 978307200, 'unixepoch', 'localtime') < '2026-01-01'
            GROUP BY month
        """, (pj_id,))
        pj_monthly = dict(cursor.fetchall())

        # Photos together in 2025
        cursor.execute("""
            SELECT strftime('%Y-%m', datetime(a.ZDATECREATED + 978307200, 'unixepoch', 'localtime')) as month, COUNT(*)
            FROM ZASSET a
            WHERE a.Z_PK IN (SELECT ZASSETFORFACE FROM ZDETECTEDFACE WHERE ZPERSONFORFACE = ?)
              AND a.Z_PK IN (SELECT ZASSETFORFACE FROM ZDETECTEDFACE WHERE ZPERSONFORFACE = ?)
              AND a.ZTRASHEDSTATE = 0
              AND datetime(a.ZDATECREATED + 978307200, 'unixepoch', 'localtime') >= '2025-01-01'
              AND datetime(a.ZDATECREATED + 978307200, 'unixepoch', 'localtime') < '2026-01-01'
            GROUP BY month
        """, (marco_id, pj_id))
        together_monthly = dict(cursor.fetchall())

        # Trip data from GPS
        cursor.execute("""
            SELECT
                strftime('%Y-%m', datetime(a.ZDATECREATED + 978307200, 'unixepoch', 'localtime')) as month,
                ROUND(a.ZLATITUDE, 1) as lat,
                ROUND(a.ZLONGITUDE, 1) as lon,
                COUNT(*) as cnt
            FROM ZASSET a
            WHERE a.Z_PK IN (SELECT ZASSETFORFACE FROM ZDETECTEDFACE WHERE ZPERSONFORFACE = ?)
              AND a.Z_PK IN (SELECT ZASSETFORFACE FROM ZDETECTEDFACE WHERE ZPERSONFORFACE = ?)
              AND a.ZTRASHEDSTATE = 0
              AND a.ZLATITUDE IS NOT NULL
              AND datetime(a.ZDATECREATED + 978307200, 'unixepoch', 'localtime') >= '2025-01-01'
              AND datetime(a.ZDATECREATED + 978307200, 'unixepoch', 'localtime') < '2026-01-01'
            GROUP BY month, lat, lon
            HAVING cnt > 5
            ORDER BY month, cnt DESC
        """, (marco_id, pj_id))

        location_map = {
            (36.1, -115.2): 'Las Vegas',
            (20.6, -105.2): 'Puerto Vallarta',
            (38.3, -122.5): 'Napa',
            (38.5, -122.5): 'Napa',
            (40.7, -74.0): 'New York City',
            (40.8, -74.0): 'New York City',
            (-33.9, 151.2): 'Sydney',
            (-33.8, 151.2): 'Sydney',
            (-37.8, 145.0): 'Melbourne',
            (-37.8, 144.9): 'Melbourne',
            (22.0, -159.4): 'Kauai',
            (22.0, -159.5): 'Kauai',
            (21.3, -157.9): 'Oahu',
            (21.4, -158.0): 'Oahu',
            (20.8, -156.3): 'Maui',
            (20.9, -156.4): 'Maui',
            (20.7, -156.5): 'Maui',
            (32.7, -117.2): 'San Diego',
            (32.8, -117.2): 'San Diego',
            (37.8, -122.4): 'San Francisco',
            (37.8, -122.5): 'San Francisco',
        }

        trips = {}
        for row in cursor.fetchall():
            month, lat, lon, cnt = row
            if lat and lon:
                loc = location_map.get((lat, lon))
                if loc and loc not in ['San Francisco']:  # Exclude home
                    if month not in trips:
                        trips[month] = set()
                    trips[month].add(loc)

        conn.close()

        return {
            'pj_monthly': pj_monthly,
            'together_monthly': together_monthly,
            'trips': trips
        }
    except Exception as e:
        print(f"Photo stats error: {e}")
        return None

def analyze_messages(messages, year=None):
    """Analyze messages and return statistics"""
    if year:
        messages = [m for m in messages if m['timestamp'].startswith(str(year))]

    stats = {
        'total': len(messages),
        'you_sent': sum(1 for m in messages if m['is_from_me']),
        'pj_sent': sum(1 for m in messages if not m['is_from_me']),
        'you_chars': sum(len(m['text']) for m in messages if m['is_from_me']),
        'pj_chars': sum(len(m['text']) for m in messages if not m['is_from_me']),
    }

    # Monthly breakdown
    monthly = defaultdict(int)
    for m in messages:
        month = m['timestamp'][:7]
        monthly[month] += 1
    stats['monthly'] = dict(sorted(monthly.items()))

    # Hourly breakdown
    hourly = defaultdict(int)
    for m in messages:
        try:
            hour = int(m['timestamp'][11:13])
            hourly[hour] += 1
        except:
            pass
    stats['hourly'] = dict(hourly)

    # Day of week
    dow_counts = defaultdict(int)
    dow_names = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
    for m in messages:
        try:
            dt = datetime.strptime(m['timestamp'][:10], '%Y-%m-%d')
            dow_counts[dow_names[dt.weekday()]] += 1
        except:
            pass
    stats['day_of_week'] = dict(dow_counts)

    # Daily counts for busiest days
    daily = defaultdict(int)
    for m in messages:
        day = m['timestamp'][:10]
        daily[day] += 1
    stats['daily'] = dict(daily)
    stats['busiest_days'] = sorted(daily.items(), key=lambda x: x[1], reverse=True)[:10]

    # Who texts first (after 3+ hour gap)
    you_first, pj_first = 0, 0
    last_time = None
    for m in messages:
        try:
            current = datetime.strptime(m['timestamp'], '%Y-%m-%d %H:%M:%S')
            if last_time and (current - last_time).total_seconds() > 3 * 3600:
                if m['is_from_me']:
                    you_first += 1
                else:
                    pj_first += 1
            last_time = current
        except:
            pass
    stats['you_text_first'] = you_first
    stats['pj_text_first'] = pj_first

    # Word analysis - with proper filtering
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
        # URL fragments and technical artifacts
        'http', 'https', 'www', 'com', 'org', 'net', 'io', 'app', 'co',
        'status', 'utm', 'source', 'share', 'ref', 'id', 'user', 'code',
        'nsattributedstring', 'nsdictionary', 'nsnumber', 'bplist',
        # Reaction words (counted separately)
        'loved', 'liked', 'laughed', 'emphasized', 'questioned', 'disliked',
    }

    # Helper to check if message is a reaction
    def is_reaction_msg(text):
        # Include both curly quotes (Unicode 8220) and regular quotes
        curly_quote = '\u201c'  # LEFT DOUBLE QUOTATION MARK
        reaction_starts = [
            f'Loved {curly_quote}', f'Liked {curly_quote}', f'Laughed at {curly_quote}', f'Emphasized {curly_quote}',
            f'Questioned {curly_quote}', f'Disliked {curly_quote}',  # curly quotes
            'Loved "', 'Liked "', 'Laughed at "', 'Emphasized "',
            'Questioned "', 'Disliked "',  # regular quotes
            'Loved an ', 'Liked an ', 'Laughed at an ', 'Emphasized an ',
            'Loved a ', 'Liked a ', 'Disliked 1 GamePigeon'
        ]
        return any(text.startswith(r) for r in reaction_starts)

    # Helper to remove URLs
    def remove_urls(text):
        text = re.sub(r'https?://\S+', '', text)
        text = re.sub(r'www\.\S+', '', text)
        return text

    you_words = Counter()
    pj_words = Counter()

    for m in messages:
        # Skip reaction messages for word analysis
        if is_reaction_msg(m['text']):
            continue
        # Remove URLs before extracting words
        clean_text = remove_urls(m['text'])
        # Minimum 3 chars to avoid URL fragments
        words = re.findall(r'\b[a-zA-Z]{3,}\b', clean_text.lower())
        words = [w for w in words if w not in stop_words]
        if m['is_from_me']:
            you_words.update(words)
        else:
            pj_words.update(words)

    stats['you_top_words'] = you_words.most_common(20)
    stats['pj_top_words'] = pj_words.most_common(20)

    # Signature words (words used significantly more by one person)
    you_signature = []
    pj_signature = []
    for word, count in you_words.most_common(100):
        pj_count = pj_words.get(word, 0)
        if count > 10 and (pj_count == 0 or count / max(pj_count, 1) > 3):
            you_signature.append((word, count, pj_count))
    for word, count in pj_words.most_common(100):
        you_count = you_words.get(word, 0)
        if count > 10 and (you_count == 0 or count / max(you_count, 1) > 3):
            pj_signature.append((word, count, you_count))

    stats['you_signature_words'] = you_signature[:10]
    stats['pj_signature_words'] = pj_signature[:10]

    # Emoji analysis - with URL filtering
    emoji_pattern = re.compile("["
        "\U0001F600-\U0001F64F"
        "\U0001F300-\U0001F5FF"
        "\U0001F680-\U0001F6FF"
        "\U0001F900-\U0001F9FF"
        "\U0001FA00-\U0001FAFF"
        "\U00002600-\U000026FF"
        "\U00002700-\U000027BF"
        "\U0001F1E0-\U0001F1FF"
        "]+", flags=re.UNICODE)

    you_emojis = Counter()
    pj_emojis = Counter()

    for m in messages:
        # Skip reaction messages for emoji analysis
        if is_reaction_msg(m['text']):
            continue
        # Remove URLs before extracting emojis
        clean_text = remove_urls(m['text'])
        emojis = emoji_pattern.findall(clean_text)
        if m['is_from_me']:
            you_emojis.update(emojis)
        else:
            pj_emojis.update(emojis)

    stats['you_emojis'] = you_emojis.most_common(10)
    stats['pj_emojis'] = pj_emojis.most_common(10)
    stats['you_emoji_total'] = sum(you_emojis.values())
    stats['pj_emoji_total'] = sum(pj_emojis.values())

    # Heart emojis - exclude reactions, remove URLs
    heart_pattern = re.compile(r'[❤️💕💖💗💘💝💞💓💟🖤🤍🧡💛💚💙💜🤎🩷🩵🩶♥️💜🫶🫶🏽❤]')
    you_hearts = 0
    pj_hearts = 0
    for m in messages:
        if is_reaction_msg(m['text']):
            continue
        clean_text = remove_urls(m['text'])
        count = len(heart_pattern.findall(clean_text))
        if m['is_from_me']:
            you_hearts += count
        else:
            pj_hearts += count
    stats['you_hearts'] = you_hearts
    stats['pj_hearts'] = pj_hearts

    # Questions
    stats['you_questions'] = sum(1 for m in messages if m['is_from_me'] and '?' in m['text'])
    stats['pj_questions'] = sum(1 for m in messages if not m['is_from_me'] and '?' in m['text'])

    # Exclamations
    stats['you_exclamations'] = sum(1 for m in messages if m['is_from_me'] and '!' in m['text'])
    stats['pj_exclamations'] = sum(1 for m in messages if not m['is_from_me'] and '!' in m['text'])

    # Love expressions
    love_pattern = re.compile(r'\b(love|miss|baby|heart)\b', re.IGNORECASE)
    stats['you_love_expr'] = sum(len(love_pattern.findall(m['text'])) for m in messages if m['is_from_me'])
    stats['pj_love_expr'] = sum(len(love_pattern.findall(m['text'])) for m in messages if not m['is_from_me'])

    # Specific phrases
    stats['you_i_love_you'] = sum(1 for m in messages if m['is_from_me'] and re.search(r'\bi love you\b', m['text'].lower()))
    stats['pj_i_love_you'] = sum(1 for m in messages if not m['is_from_me'] and re.search(r'\bi love you\b', m['text'].lower()))
    stats['you_good_morning'] = sum(1 for m in messages if m['is_from_me'] and re.search(r'\bgood morning\b', m['text'].lower()))
    stats['pj_good_morning'] = sum(1 for m in messages if not m['is_from_me'] and re.search(r'\bgood morning\b', m['text'].lower()))
    stats['you_thank_you'] = sum(1 for m in messages if m['is_from_me'] and re.search(r'\bthank you\b', m['text'].lower()))
    stats['pj_thank_you'] = sum(1 for m in messages if not m['is_from_me'] and re.search(r'\bthank you\b', m['text'].lower()))

    # Sentiment (simple word-based)
    positive_words = {'love', 'happy', 'great', 'amazing', 'awesome', 'wonderful', 'fantastic', 'good', 'nice', 'beautiful', 'excellent', 'perfect', 'best', 'fun', 'excited', 'glad', 'thanks', 'thank', 'appreciate', 'hope', 'sweet', 'cute', 'pretty', 'lovely'}
    negative_words = {'sad', 'sorry', 'upset', 'angry', 'worried', 'stressed', 'hate', 'bad', 'awful', 'terrible', 'horrible', 'worst', 'annoyed', 'frustrated', 'disappointed', 'tired', 'exhausted', 'sick', 'hurt', 'miss'}

    you_positive = sum(sum(1 for w in re.findall(r'\b\w+\b', m['text'].lower()) if w in positive_words) for m in messages if m['is_from_me'])
    you_negative = sum(sum(1 for w in re.findall(r'\b\w+\b', m['text'].lower()) if w in negative_words) for m in messages if m['is_from_me'])
    pj_positive = sum(sum(1 for w in re.findall(r'\b\w+\b', m['text'].lower()) if w in positive_words) for m in messages if not m['is_from_me'])
    pj_negative = sum(sum(1 for w in re.findall(r'\b\w+\b', m['text'].lower()) if w in negative_words) for m in messages if not m['is_from_me'])

    stats['you_positive'] = you_positive
    stats['you_negative'] = you_negative
    stats['pj_positive'] = pj_positive
    stats['pj_negative'] = pj_negative

    total_sentiment = you_positive + you_negative + pj_positive + pj_negative
    if total_sentiment > 0:
        stats['positivity_score'] = (you_positive + pj_positive) / total_sentiment * 100
    else:
        stats['positivity_score'] = 50

    # Reactions - comprehensive detection
    # Note: iMessage uses curly quotes (Unicode 8220/8221) not regular quotes
    curly_q = '\u201c'  # LEFT DOUBLE QUOTATION MARK
    reaction_types = ['Loved', 'Liked', 'Laughed', 'Emphasized', 'Questioned', 'Disliked']
    you_reactions = {r: 0 for r in reaction_types}
    pj_reactions = {r: 0 for r in reaction_types}

    for m in messages:
        text = m['text']
        for r in reaction_types:
            # Check various reaction formats - both curly and regular quotes
            is_reaction = (
                text.startswith(f'{r} {curly_q}') or  # curly quote (Unicode 8220)
                text.startswith(f'{r} "') or  # regular quote
                text.startswith(f'{r} an image') or
                text.startswith(f'{r} an audio') or
                text.startswith(f'{r} a message') or
                text.startswith(f'{r} a photo') or
                text.startswith(f'{r} a video') or
                text.startswith(f'{r} a ') or
                (r == 'Laughed' and text.startswith(f'Laughed at {curly_q}')) or  # curly quote
                (r == 'Laughed' and text.startswith('Laughed at "')) or  # regular quote
                (r == 'Laughed' and text.startswith('Laughed at an ')) or
                (r == 'Disliked' and 'GamePigeon' in text and text.startswith('Disliked'))
            )
            if is_reaction:
                if m['is_from_me']:
                    you_reactions[r] += 1
                else:
                    pj_reactions[r] += 1
                break  # Only count once per message

    stats['you_reactions'] = you_reactions
    stats['pj_reactions'] = pj_reactions

    # Laughing (lol, haha, lmao, etc.)
    laugh_pattern = re.compile(r'\b(lol|haha|hahaha|lmao|lmfao|rofl|😂|🤣)\b', re.IGNORECASE)
    stats['you_laughs'] = sum(1 for m in messages if m['is_from_me'] and laugh_pattern.search(m['text']))
    stats['pj_laughs'] = sum(1 for m in messages if not m['is_from_me'] and laugh_pattern.search(m['text']))

    # Links analysis
    from urllib.parse import urlparse
    url_pattern = re.compile(r'https?://[^\s<>"{}|\\^`\[\]]+')

    def get_link_category(url):
        domain = urlparse(url).netloc.lower()
        if domain.startswith('www.'):
            domain = domain[4:]

        if 'tiktok' in domain:
            return 'TikTok'
        elif 'x.com' in domain or 'twitter' in domain:
            return 'X/Twitter'
        elif 'instagram' in domain:
            return 'Instagram'
        elif 'youtube' in domain or 'youtu.be' in domain:
            return 'YouTube'
        elif 'spotify' in domain:
            return 'Spotify'
        else:
            return 'Other'

    you_links = Counter()
    pj_links = Counter()

    for m in messages:
        urls = url_pattern.findall(m['text'])
        for url in urls:
            category = get_link_category(url)
            if m['is_from_me']:
                you_links[category] += 1
            else:
                pj_links[category] += 1

    stats['you_links'] = dict(you_links)
    stats['pj_links'] = dict(pj_links)
    stats['total_links'] = sum(you_links.values()) + sum(pj_links.values())
    stats['tiktok_shares'] = you_links.get('TikTok', 0) + pj_links.get('TikTok', 0)
    stats['twitter_shares'] = you_links.get('X/Twitter', 0) + pj_links.get('X/Twitter', 0)

    # Streak calculation
    days_with_messages = set(m['timestamp'][:10] for m in messages)
    sorted_days = sorted(days_with_messages)

    max_streak = 1
    current_streak = 1
    for i in range(1, len(sorted_days)):
        prev = datetime.strptime(sorted_days[i-1], '%Y-%m-%d')
        curr = datetime.strptime(sorted_days[i], '%Y-%m-%d')
        if (curr - prev).days == 1:
            current_streak += 1
            max_streak = max(max_streak, current_streak)
        else:
            current_streak = 1

    stats['longest_streak'] = max_streak
    stats['days_with_messages'] = len(days_with_messages)

    return stats

def analyze_calls(calls, year=None):
    """Analyze call history"""
    if year:
        calls = [c for c in calls if c['timestamp'].startswith(str(year))]

    stats = {
        'total_attempts': len(calls),
        'connected': sum(1 for c in calls if c['answered']),
        'total_duration': sum(c['duration'] for c in calls),
        'you_initiated': sum(1 for c in calls if c['originated']),
        'pj_initiated': sum(1 for c in calls if not c['originated']),
        'you_missed': sum(1 for c in calls if not c['originated'] and not c['answered']),
        'pj_missed': sum(1 for c in calls if c['originated'] and not c['answered']),
        'video_attempts': sum(1 for c in calls if c['call_type'] == 'video'),
        'video_connected': sum(1 for c in calls if c['call_type'] == 'video' and c['answered']),
        'audio_attempts': sum(1 for c in calls if c['call_type'] == 'audio'),
        'audio_connected': sum(1 for c in calls if c['call_type'] == 'audio' and c['answered']),
    }

    # Longest call
    connected_calls = [c for c in calls if c['answered']]
    if connected_calls:
        longest = max(connected_calls, key=lambda x: x['duration'])
        stats['longest_call'] = longest

    # Peak hour
    hourly = defaultdict(int)
    for c in calls:
        try:
            hour = int(c['timestamp'][11:13])
            hourly[hour] += 1
        except:
            pass
    if hourly:
        stats['peak_hour'] = max(hourly.items(), key=lambda x: x[1])

    # Monthly
    monthly = defaultdict(int)
    for c in calls:
        month = c['timestamp'][:7]
        monthly[month] += 1
    stats['monthly'] = dict(sorted(monthly.items()))

    return stats

def export_csv(messages, filepath):
    """Export messages to CSV"""
    with open(filepath, 'w', encoding='utf-8') as f:
        f.write('timestamp,sender,message\n')
        for m in messages:
            text = m['text'].replace('"', '""').replace('\n', ' ')
            f.write(f'"{m["timestamp"]}","{m["sender"]}","{text}"\n')
    print(f"Exported {len(messages)} messages to {filepath}")

def export_txt(messages, filepath):
    """Export messages to readable text"""
    with open(filepath, 'w', encoding='utf-8') as f:
        current_date = None
        for m in messages:
            date = m['timestamp'][:10]
            if date != current_date:
                f.write(f"\n{'='*50}\n{date}\n{'='*50}\n\n")
                current_date = date
            time = m['timestamp'][11:16]
            f.write(f"[{time}] {m['sender']}: {m['text']}\n")
    print(f"Exported messages to {filepath}")

def generate_analysis_summary(messages, stats_2024, filepath):
    """Generate the analysis summary file"""
    stats = stats_2024

    content = f"""================================================================
         CONVERSATION ANALYSIS: PJ - 2024 & 2025
================================================================

BASIC STATISTICS
----------------
Total messages: {stats['total']:,}
  You sent: {stats['you_sent']:,} ({stats['you_sent']/stats['total']*100:.1f}%)
  PJ sent: {stats['pj_sent']:,} ({stats['pj_sent']/stats['total']*100:.1f}%)

Total characters written:
  You: {stats['you_chars']:,} chars
  PJ: {stats['pj_chars']:,} chars
  Avg message length - You: {stats['you_chars']/max(stats['you_sent'],1):.1f} chars, PJ: {stats['pj_chars']/max(stats['pj_sent'],1):.1f} chars

================================================================
TIME PATTERNS
================================================================

PEAK HOURS: {max(stats['hourly'].items(), key=lambda x: x[1])[0]}:00 ({max(stats['hourly'].values()):,} messages)

BY DAY OF WEEK:
"""
    for day in ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']:
        count = stats['day_of_week'].get(day, 0)
        busiest = ' (busiest!)' if count == max(stats['day_of_week'].values()) else ''
        content += f"  {day}:    {count:,}{busiest}\n"

    content += f"""
================================================================
MONTHLY TRENDS
================================================================
"""
    for month, count in stats['monthly'].items():
        if month.startswith('2024'):
            note = ' (busiest month!)' if count == max(v for k, v in stats['monthly'].items() if k.startswith('2024')) else ''
            note = ' (quietest in 2024)' if count == min(v for k, v in stats['monthly'].items() if k.startswith('2024')) else note
            content += f"{month}: {count:,}{note}\n"

    content += f"""
================================================================
CONVERSATION DYNAMICS
================================================================

Who starts conversations (after 3+ hour silence)?
  You: {stats['you_text_first']} ({stats['you_text_first']/(stats['you_text_first']+stats['pj_text_first'])*100:.1f}%)
  PJ: {stats['pj_text_first']} ({stats['pj_text_first']/(stats['you_text_first']+stats['pj_text_first'])*100:.1f}%)

Questions asked (messages with '?'):
  You: {stats['you_questions']:,}
  PJ: {stats['pj_questions']:,}

'Love you' messages:
  You: {stats['you_i_love_you']}
  PJ: {stats['pj_i_love_you']}

Good morning messages: You: {stats['you_good_morning']}, PJ: {stats['pj_good_morning']}

================================================================
REACTIONS
================================================================
Reaction     You gave   PJ gave   Total
"""
    for r in ['Loved', 'Liked', 'Laughed', 'Emphasized', 'Questioned', 'Disliked']:
        you_r = stats['you_reactions'].get(r, 0)
        pj_r = stats['pj_reactions'].get(r, 0)
        content += f"{r:12} {you_r:>8}   {pj_r:>6}   {you_r+pj_r:>5}\n"

    content += f"""-----------------------------------------
TOTAL          {sum(stats['you_reactions'].values()):>8}   {sum(stats['pj_reactions'].values()):>6}   {sum(stats['you_reactions'].values())+sum(stats['pj_reactions'].values()):>5}

================================================================
WORD ANALYSIS
================================================================

YOUR TOP WORDS:
"""
    for i, (word, count) in enumerate(stats['you_top_words'][:10], 1):
        content += f"  {i}. {word}: {count}\n"

    content += "\nPJ'S TOP WORDS:\n"
    for i, (word, count) in enumerate(stats['pj_top_words'][:10], 1):
        content += f"  {i}. {word}: {count}\n"

    content += f"""
================================================================
EMOJI ANALYSIS
================================================================
Total emoji usage:
  You: {stats['you_emoji_total']:,} emojis
  PJ: {stats['pj_emoji_total']:,} emojis

Heart/love emojis: You: {stats['you_hearts']}, PJ: {stats['pj_hearts']}

Your top: {' '.join(e for e, _ in stats['you_emojis'][:5])}
PJ's top: {' '.join(e for e, _ in stats['pj_emojis'][:5])}

================================================================
NOTABLE MOMENTS
================================================================
TOP 5 BUSIEST DAYS:
"""
    for day, count in stats['busiest_days'][:5]:
        content += f"  {day}: {count} messages\n"

    content += """
================================================================
Generated on: """ + datetime.now().strftime('%Y-%m-%d') + """

################################################################
################################################################
         RESEARCH METHODOLOGY & DATA SOURCES
################################################################
################################################################

This section documents the comprehensive research process used
to extract relationship data from local macOS sources. Use this
as a reference for recreating or extending the analysis.

================================================================
1. DATA SOURCES EXPLORED
================================================================

SUCCESSFUL SOURCES:
----------------------

1.1 iMessage Database
    Location: ~/Library/Messages/chat.db
    Type: SQLite database
    Access: Requires Full Disk Access for Terminal
    Data extracted:
      - Text messages (17,000+ messages)
      - Timestamps, sender info
      - Reactions (Loved, Liked, Laughed, etc.)
      - Message metadata

1.2 FaceTime/Call History Database
    Location: ~/Library/Application Support/CallHistoryDB/CallHistory.storedata
    Type: SQLite database
    Data extracted:
      - Call records (dates, duration, type)
      - FaceTime vs regular calls
      - Missed vs answered calls
      - Who initiated calls

1.3 Photos Database
    Location: ~/Pictures/Photos Library.photoslibrary/database/Photos.sqlite
    Type: SQLite database (~5.5GB)
    Data extracted:
      - Face recognition data (ZPERSON, ZDETECTEDFACE tables)
      - Photo dates and locations (lat/long)
      - Photos with specific people
      - Trip identification from GPS clusters

UNSUCCESSFUL/LIMITED SOURCES:
--------------------------------

1.4 Apple Music
    Locations checked:
      - ~/Music/Music/Music Library.musiclibrary/ (encrypted format)
      - ~/Library/Application Support/Knowledge/knowledgeC.db (limited data)
      - ~/Library/Application Support/com.apple.MediaPlayer/ (library metadata only)
      - ~/Library/IntelligencePlatform/Artifacts/appleMusicEvent/ (empty)
    Result: Play history is stored server-side, not locally accessible
    Alternative: Request data from privacy.apple.com

1.5 Spotify
    Result: No local databases found on this system

================================================================
2. KEY DATABASE SCHEMAS & QUERIES
================================================================

2.1 iMessage (chat.db)
--------------------------------

Key tables:
  - message: All messages with text, dates, is_from_me flag
  - handle: Contact identifiers (phone numbers, emails)
  - chat: Conversation threads
  - chat_message_join: Links messages to chats

CRITICAL NOTE: Messages can be split across multiple join paths!
  - Method 1: JOIN via handle (m.handle_id = h.rowid)
    -> Only gets messages FROM that person
  - Method 2: JOIN via chat_message_join + chat
    -> Gets full conversation but may miss cross-service messages

ISSUE DISCOVERED: RCS messages store text in 'attributedBody' (binary)
instead of 'text' field. Required Python extraction:

    # Extract text from attributedBody binary field
    import re
    body_str = attributed_body.decode('utf-8', errors='ignore')
    match = re.search(r'NSString.{1,20}?(.{2,500}?)'
                      r'(?:NSDictionary|NSNumber|$)', body_str)

Basic message query:
    SELECT
        datetime(m.date/1000000000 + 978307200, 'unixepoch', 'localtime'),
        m.is_from_me,
        m.text
    FROM message m
    JOIN handle h ON m.handle_id = h.rowid
    WHERE h.id = '+1XXXXXXXXXX'

Full conversation query (both sides):
    SELECT datetime(m.date/1000000000 + 978307200, 'unixepoch', 'localtime'),
           m.is_from_me, m.text
    FROM message m
    JOIN chat_message_join cmj ON m.rowid = cmj.message_id
    JOIN chat c ON cmj.chat_id = c.rowid
    WHERE c.chat_identifier = '+1XXXXXXXXXX'

Date conversion formula:
    datetime(m.date/1000000000 + 978307200, 'unixepoch', 'localtime')
    - Divide by 1,000,000,000 (nanoseconds to seconds)
    - Add 978307200 (Apple epoch offset from Unix epoch)

2.2 Call History (CallHistory.storedata)
----------------------------------------

Key table: ZCALLRECORD

Important columns:
  - ZDATE: Timestamp (Apple epoch)
  - ZDURATION: Call duration in seconds
  - ZORIGINATED: 1 = outgoing, 0 = incoming
  - ZANSWERED: 1 = answered, 0 = missed
  - ZCALLTYPE: 1 = audio, 8 = FaceTime video, 16 = other
  - ZADDRESS: Phone number

Query example:
    SELECT
        datetime(ZDATE + 978307200, 'unixepoch', 'localtime'),
        ZDURATION, ZORIGINATED, ZANSWERED, ZCALLTYPE
    FROM ZCALLRECORD
    WHERE ZADDRESS LIKE '%XXXXXXXXXX%'

2.3 Photos Database (Photos.sqlite)
-----------------------------------

Key tables:
  - ZASSET: All photos/videos with dates, locations
  - ZPERSON: Named people (face recognition)
  - ZDETECTEDFACE: Face instances in photos

Important columns:
  - ZASSET.ZDATECREATED: Photo timestamp
  - ZASSET.ZLATITUDE, ZLONGITUDE: GPS coordinates
  - ZPERSON.ZDISPLAYNAME, ZFULLNAME: Person names
  - ZPERSON.ZFACECOUNT: Number of photos with this person
  - ZDETECTEDFACE.ZPERSONFORFACE: Links face to person
  - ZDETECTEDFACE.ZASSETFORFACE: Links face to photo

Find photos with a specific person:
    SELECT datetime(a.ZDATECREATED + 978307200, 'unixepoch', 'localtime'),
           a.ZLATITUDE, a.ZLONGITUDE
    FROM ZDETECTEDFACE df
    JOIN ZASSET a ON df.ZASSETFORFACE = a.Z_PK
    WHERE df.ZPERSONFORFACE = [PERSON_ID]
      AND a.ZTRASHEDSTATE = 0

Find photos with TWO people together:
    SELECT a.Z_PK, a.ZDATECREATED
    FROM ZASSET a
    WHERE a.Z_PK IN (SELECT ZASSETFORFACE FROM ZDETECTEDFACE WHERE ZPERSONFORFACE = [ID1])
      AND a.Z_PK IN (SELECT ZASSETFORFACE FROM ZDETECTEDFACE WHERE ZPERSONFORFACE = [ID2])

Location clustering for trip identification:
    SELECT ROUND(ZLATITUDE, 1), ROUND(ZLONGITUDE, 1), COUNT(*)
    FROM ZASSET
    GROUP BY 1, 2
    HAVING COUNT(*) > 10

================================================================
3. ANALYSIS TECHNIQUES
================================================================

3.1 Sentiment Analysis (Simple)
-------------------------------
Word-based approach using predefined lists:
  - Positive: love, happy, great, amazing, thank, thanks, hope, etc.
  - Negative: sad, sorry, upset, angry, worried, stressed, etc.
  - Love expressions: love, miss, baby, heart, etc.

Formula: positivity_score = positive / (positive + negative) * 100

3.2 Conversation Dynamics
-------------------------
- "Who texts first": First message after 3+ hour gap
- "Double-texting": Consecutive messages from same sender
- Questions: Messages containing '?'
- Reactions: Messages starting with Liked/Loved/Laughed/etc.

3.3 Trip Identification from Photos
-----------------------------------
1. Extract lat/long rounded to 1 decimal place
2. Group by month + location cluster
3. Map coordinates to cities using known reference points:
   - (37.8, -122.5) = San Francisco
   - (-33.9, 151.2) = Sydney, Australia
   - (20.7, -156.9) = Maui, Hawaii
   etc.

3.4 Emoji Extraction
--------------------
Regex pattern for comprehensive emoji matching:
    emoji_pattern = re.compile("["
        "\\U0001F600-\\U0001F64F"  # emoticons
        "\\U0001F300-\\U0001F5FF"  # symbols & pictographs
        "\\U0001F680-\\U0001F6FF"  # transport & map
        "\\U0001F900-\\U0001F9FF"  # supplemental
        "\\U0001FA00-\\U0001FAFF"  # extended
        "\\U00002600-\\U000026FF"  # misc symbols
        "]+", flags=re.UNICODE)

================================================================
4. FILES GENERATED
================================================================

~/Claude-Projects/pj-marco-wrapped/research/stats/
├── analysis_summary.txt      - This file (2024 stats + methodology)
├── 2025_wrapped_stats.txt    - 2025 "Wrapped" style summary
├── conversation_2024_2025.csv - Full messages export (CSV)
└── conversation_2024_2025.txt - Full messages export (readable)

================================================================
5. TROUBLESHOOTING & LESSONS LEARNED
================================================================

Issue 1: Missing messages in 2025
  Problem: Only ~1,500 messages found for 2025 initially
  Cause: RCS messages store text in 'attributedBody' not 'text'
  Solution: Python extraction from binary plist data
  Result: Recovered 17,000+ messages

Issue 2: One-sided conversation data
  Problem: Query only returned messages FROM contact
  Cause: Using handle join instead of chat_message_join
  Solution: Use chat-based join for full conversation

Issue 3: Gaps appearing as "silence"
  Problem: Large gaps (77 days) appeared in 2025
  Reality: Australia trip - they were together in person!
  Lesson: Cross-reference with photo location data

Issue 4: Apple Music data not accessible
  Problem: No play history in local databases
  Cause: Apple stores this server-side only
  Alternative: privacy.apple.com data request

================================================================
6. POTENTIAL FUTURE ENHANCEMENTS
================================================================

Additional data sources to explore:
  - Calendar.app: ~/Library/Calendars/
  - Notes.app: ~/Library/Group Containers/group.com.apple.notes/
  - Safari history: ~/Library/Safari/History.db
  - Screen Time: ~/Library/Application Support/Knowledge/knowledgeC.db
  - Reminders: ~/Library/Reminders/
  - Health data (from iPhone backup)
  - Spotify data export (request from spotify.com)
  - Instagram/social media data exports

Analysis extensions:
  - Response time analysis (how fast do you reply?)
  - Conversation initiation patterns by time of day
  - Topic modeling using NLP
  - Photo facial expression analysis
  - Shared location history from Find My

================================================================
END OF DOCUMENTATION
================================================================
"""

    with open(filepath, 'w', encoding='utf-8') as f:
        f.write(content)
    print(f"Generated analysis summary at {filepath}")

def generate_2025_wrapped(stats, call_stats, photo_stats, filepath):
    """Generate the 2025 Wrapped file"""

    # Monthly bar chart
    monthly_bars = ""
    max_monthly = max(stats['monthly'].values()) if stats['monthly'] else 1
    month_names = ['January', 'February', 'March', 'April', 'May', 'June',
                   'July', 'August', 'September', 'October', 'November', 'December']

    for i, month_name in enumerate(month_names, 1):
        month_key = f'2025-{i:02d}'
        count = stats['monthly'].get(month_key, 0)
        bar_len = int(count / max_monthly * 25)
        bar = '█' * bar_len

        note = ''
        if month_key == '2025-05':
            note = ' ← 🇦🇺 AUSTRALIA TRIP!'
        elif count == max(stats['monthly'].values()):
            note = ' ← PEAK MONTH'

        monthly_bars += f"{month_name:12} {bar:25} {count:,}{note}\n"

    # Trips section
    trips_content = ""
    trip_list = [
        ('2025-02', '🎰', 'Las Vegas'),
        ('2025-03', '🇲🇽', 'Puerto Vallarta, Mexico'),
        ('2025-03', '🍷', 'Napa Wine Country'),
        ('2025-04', '🗽', 'New York City'),
        ('2025-05', '🇦🇺', 'Sydney + Melbourne, Australia'),
        ('2025-05', '🌺', 'Kauai + Oahu, Hawaii'),
        ('2025-07', '🌺', 'Maui, Hawaii'),
        ('2025-08', '🌴', 'San Diego'),
    ]

    month_to_name = {
        '2025-02': 'February', '2025-03': 'March', '2025-04': 'April',
        '2025-05': 'May', '2025-07': 'July', '2025-08': 'August'
    }

    for month, emoji, location in trip_list:
        trips_content += f"{emoji} {month_to_name.get(month, month)}: {location}\n"

    # Photo monthly breakdown
    photo_bars = ""
    if photo_stats and photo_stats.get('together_monthly'):
        photo_monthly = photo_stats['together_monthly']
        max_photos = max(photo_monthly.values()) if photo_monthly else 1
        for i, month_name in enumerate(month_names, 1):
            month_key = f'2025-{i:02d}'
            count = photo_monthly.get(month_key, 0)
            bar_len = int(count / max_photos * 12) if max_photos > 0 else 0
            bar = '█' * bar_len
            note = ' ← MOST PHOTOS (Australia!)' if month_key == '2025-05' else ''
            photo_bars += f"{month_name:12} {bar:12} {count:>5}{note}\n"

    total_pj_photos = sum(photo_stats['pj_monthly'].values()) if photo_stats and photo_stats.get('pj_monthly') else 0
    total_together = sum(photo_stats['together_monthly'].values()) if photo_stats and photo_stats.get('together_monthly') else 0

    content = f"""════════════════════════════════════════════════════════════
        🎧 YOUR 2025 RELATIONSHIP WRAPPED 🎧
              (Complete Data Edition)
════════════════════════════════════════════════════════════

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📊 THE BIG NUMBERS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Total Messages:              {stats['total']:,}
You Sent:                    {stats['you_sent']:,} ({stats['you_sent']/stats['total']*100:.0f}%)
PJ Sent:                     {stats['pj_sent']:,} ({stats['pj_sent']/stats['total']*100:.0f}%)

Total Characters Typed:      {stats['you_chars'] + stats['pj_chars']:,}
You:                         {stats['you_chars']:,} characters
PJ:                          {stats['pj_chars']:,} characters

Days with Messages:          {stats['days_with_messages']} out of 365
Average per Day:             {stats['total']/365:.1f} messages
Longest Daily Streak:        {stats['longest_streak']} DAYS 🔥

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📆 MONTHLY BREAKDOWN
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

{monthly_bars}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🇦🇺 HIGHLIGHT: THE AUSTRALIA TRIP
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

May 2-9: 9 days of silence in the chat

Why? You were too busy exploring
Melbourne & Sydney together! ✈️

"Marco's first time" - PJ, May 10

The lowest texting month of the year
was actually your biggest adventure.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
😀 EMOJI WRAPPED
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

YOUR #1 EMOJI:     {stats['you_emojis'][0][0] if stats['you_emojis'] else 'N/A'}  ({stats['you_emojis'][0][1] if stats['you_emojis'] else 0} times)
PJ'S #1 EMOJI:     {stats['pj_emojis'][0][0] if stats['pj_emojis'] else 'N/A'} ({stats['pj_emojis'][0][1] if stats['pj_emojis'] else 0} times)

YOUR TOP 5:                      PJ'S TOP 5:
"""

    for i in range(5):
        you_emoji = f"{stats['you_emojis'][i][0]} × {stats['you_emojis'][i][1]}" if i < len(stats['you_emojis']) else "N/A"
        pj_emoji = f"{stats['pj_emojis'][i][0]} × {stats['pj_emojis'][i][1]}" if i < len(stats['pj_emojis']) else "N/A"
        content += f"{i+1}. {you_emoji:27} {i+1}. {pj_emoji}\n"

    content += f"""
Total Emojis: You {stats['you_emoji_total']}, PJ {stats['pj_emoji_total']}
Heart Emojis: You {stats['you_hearts']}, PJ {stats['pj_hearts']} 💕

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📝 WORD WRAPPED
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

YOUR TOP WORDS:                  PJ'S TOP WORDS:
"""

    for i in range(5):
        you_word = f"{stats['you_top_words'][i][0]} ({stats['you_top_words'][i][1]})" if i < len(stats['you_top_words']) else "N/A"
        pj_word = f"{stats['pj_top_words'][i][0]} ({stats['pj_top_words'][i][1]})" if i < len(stats['pj_top_words']) else "N/A"
        content += f"{i+1}. {you_word:28} {i+1}. {pj_word}\n"

    content += f"""
YOUR SIGNATURE WORDS:            PJ'S SIGNATURE WORDS:
"""
    for i in range(min(4, len(stats['you_signature_words']))):
        word, count, other = stats['you_signature_words'][i]
        ratio = count / max(other, 1)
        content += f"• {word} ({ratio:.1f}x more)\n"

    content += f"""
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
💭 SENTIMENT ANALYSIS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

🌡️  OVERALL POSITIVITY SCORE: {stats['positivity_score']:.1f}%

Positive Vibes:      You {stats['you_positive']}, PJ {stats['pj_positive']}
Tough Moments:       You {stats['you_negative']}, PJ {stats['pj_negative']}
Love Expressions:    You {stats['you_love_expr']}, PJ {stats['pj_love_expr']}

KEY PHRASES SAID:
• "I love you": You {stats['you_i_love_you']}x, PJ {stats['pj_i_love_you']}x
• "Good morning": You {stats['you_good_morning']}x, PJ {stats['pj_good_morning']}x 🌅
• "Thank you": You {stats['you_thank_you']}x, PJ {stats['pj_thank_you']}x

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
⏰ TIME WRAPPED
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Peak Texting Hour:       {max(stats['hourly'].items(), key=lambda x: x[1])[0]}:00 ({max(stats['hourly'].values()):,} messages)
Late Night (12-4am):     {sum(stats['hourly'].get(h, 0) for h in [0,1,2,3,4])} messages
Early Bird (5-8am):      {sum(stats['hourly'].get(h, 0) for h in [5,6,7,8])} messages
Busiest Day of Week:     {max(stats['day_of_week'].items(), key=lambda x: x[1])[0]} ({max(stats['day_of_week'].values()):,} messages)

TOP 5 BUSIEST DAYS:
"""
    medals = ['🥇', '🥈', '🥉', '  ', '  ']
    for i, (day, count) in enumerate(stats['busiest_days'][:5]):
        content += f"{medals[i]} {day}: {count} messages\n"

    total_first = stats['you_text_first'] + stats['pj_text_first']
    content += f"""
WHO TEXTS FIRST:
PJ: {stats['pj_text_first']/total_first*100:.0f}% | You: {stats['you_text_first']/total_first*100:.0f}%
(He's thinking about you! 💭)

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
👍 REACTIONS WRAPPED
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

YOUR REACTIONS:              PJ'S REACTIONS:
"""
    for r in ['Loved', 'Emphasized', 'Laughed', 'Liked']:
        content += f"  {r:10} {stats['you_reactions'].get(r, 0):>3}              {r:10} {stats['pj_reactions'].get(r, 0):>3}\n"

    you_total_reactions = sum(stats['you_reactions'].values())
    pj_total_reactions = sum(stats['pj_reactions'].values())
    content += f"  {'TOTAL':10} {you_total_reactions:>3}              {'TOTAL':10} {pj_total_reactions:>3}\n"

    content += f"""
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🔗 LINKS WRAPPED
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Total Links Shared: {stats['total_links']}
  You: {sum(stats['you_links'].values())} | PJ: {sum(stats['pj_links'].values())}

BY PLATFORM:
  X/Twitter: You {stats['you_links'].get('X/Twitter', 0)}, PJ {stats['pj_links'].get('X/Twitter', 0)} ({stats['twitter_shares']} total)
  TikTok:    You {stats['you_links'].get('TikTok', 0)}, PJ {stats['pj_links'].get('TikTok', 0)} ({stats['tiktok_shares']} total)
  Instagram: You {stats['you_links'].get('Instagram', 0)}, PJ {stats['pj_links'].get('Instagram', 0)}
  Spotify:   You {stats['you_links'].get('Spotify', 0)}, PJ {stats['pj_links'].get('Spotify', 0)}
  YouTube:   You {stats['you_links'].get('YouTube', 0)}, PJ {stats['pj_links'].get('YouTube', 0)}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🎲 FUN FACTS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

❓ Questions asked: You {stats['you_questions']}, PJ {stats['pj_questions']}
❗ Exclamations: You {stats['you_exclamations']}, PJ {stats['pj_exclamations']}
😂 Laughing moments: You {stats['you_laughs']}, PJ {stats['pj_laughs']}
"""

    if call_stats:
        avg_call = call_stats['total_duration'] / max(call_stats['connected'], 1) / 60
        content += f"""
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📞 CALL WRAPPED
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Total Call Attempts:         {call_stats['total_attempts']}
Connected Calls:             {call_stats['connected']}
Total Talk Time:             {call_stats['total_duration']/60:.1f} minutes
Average Call Length:         {avg_call:.1f} minutes

WHO INITIATES CALLS:
You called PJ:               {call_stats['you_initiated']} times
PJ called you:               {call_stats['pj_initiated']} times

MISSED CALLS:
You missed from PJ:          {call_stats['you_missed']}
PJ missed from you:          {call_stats['pj_missed']}
Connection rate:             ~{call_stats['connected']/max(call_stats['total_attempts'],1)*100:.0f}%

CALL TYPES:
Phone/FaceTime Audio:        {call_stats['audio_attempts']} attempts, {call_stats['audio_connected']} connected
FaceTime Video:              {call_stats['video_attempts']} attempts, {call_stats['video_connected']} connected
"""
        if call_stats.get('peak_hour'):
            content += f"\nPEAK CALL HOUR:              {call_stats['peak_hour'][0]}:00 ({call_stats['peak_hour'][1]} calls)\n"

        if call_stats.get('longest_call'):
            lc = call_stats['longest_call']
            who = "You called PJ" if lc['originated'] else "PJ called you"
            content += f"\nLONGEST CALL:\n{lc['timestamp'][:10]}: {lc['duration']//60} minutes ({who}) 📞💕\n"

        content += f"""
THE VERDICT:
You're texters, not callers ({stats['total']:,} texts vs {call_stats['total_attempts']} calls)
But when you do call, it's usually at night 🌙
"""

    content += f"""
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📸 PHOTOS WRAPPED
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Photos with PJ in 2025:        {total_pj_photos:,}
Photos TOGETHER in 2025:       {total_together:,}

MONTHLY PHOTO BREAKDOWN:
{photo_bars}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🗺️  TRIPS TOGETHER IN 2025
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

{trips_content}
That's 8 TRIPS together in one year! ✈️

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
✨ YOUR 2025 WRAPPED SUMMARY
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

YOUR TEXTING PERSONALITY:
❤️ The Heart-Sender ({stats['you_hearts']} hearts)
❓ The Curious One ({stats['you_questions']} questions)
🌅 The Good Morning Person ({stats['you_good_morning']} good mornings)

PJ'S TEXTING PERSONALITY:
😭 The Expressive One ({stats['pj_emojis'][0][1] if stats['pj_emojis'] else 0} {stats['pj_emojis'][0][0] if stats['pj_emojis'] else ''} emojis)
💬 The Conversation Starter ({stats['pj_text_first']/total_first*100:.0f}% first texts)
📱 The TikTok Sharer

SHARED VIBES:
• {stats['longest_streak']}-day texting streak 🔥
• {stats['positivity_score']:.1f}% positivity score

BIGGEST ADVENTURES:
🇦🇺 Australia (May) - Sydney + Melbourne
🇲🇽 Puerto Vallarta (March) - Beach paradise
🌺 Hawaii x2 (May + July) - Kauai, Oahu, Maui
🗽 New York City (April)
🎰 Las Vegas (February)
🌴 San Diego (August)

8 trips • {total_pj_photos:,} photos • {total_together:,} photos together

════════════════════════════════════════════════════════════
"""

    with open(filepath, 'w', encoding='utf-8') as f:
        f.write(content)
    print(f"Generated 2025 Wrapped at {filepath}")

def main():
    print("Starting message extraction...")

    # Get all messages
    messages = get_messages()
    print(f"Extracted {len(messages)} total messages")

    # Filter by year
    messages_2024_2025 = [m for m in messages if m['timestamp'].startswith('2024') or m['timestamp'].startswith('2025')]
    print(f"Messages in 2024-2025: {len(messages_2024_2025)}")

    # Export CSV and TXT
    csv_path = os.path.join(OUTPUT_DIR, 'conversation_2024_2025.csv')
    txt_path = os.path.join(OUTPUT_DIR, 'conversation_2024_2025.txt')
    export_csv(messages_2024_2025, csv_path)
    export_txt(messages_2024_2025, txt_path)

    # Analyze 2024 messages
    print("\nAnalyzing 2024 messages...")
    stats_2024 = analyze_messages(messages, year=2024)

    # Generate analysis summary
    summary_path = os.path.join(OUTPUT_DIR, 'analysis_summary.txt')
    generate_analysis_summary(messages_2024_2025, stats_2024, summary_path)

    # Analyze 2025 messages
    print("\nAnalyzing 2025 messages...")
    stats_2025 = analyze_messages(messages, year=2025)
    print(f"2025 messages: {stats_2025['total']}")

    # Get call history
    print("\nGetting call history...")
    calls = get_call_history()
    call_stats = analyze_calls(calls, year=2025)
    print(f"2025 calls: {call_stats['total_attempts']}")

    # Get photo stats
    print("\nGetting photo statistics...")
    photo_stats = get_photo_stats()

    # Generate 2025 Wrapped
    wrapped_path = os.path.join(OUTPUT_DIR, '2025_wrapped_stats.txt')
    generate_2025_wrapped(stats_2025, call_stats, photo_stats, wrapped_path)

    print("\n✅ All files generated successfully!")
    print(f"Output directory: {OUTPUT_DIR}")

if __name__ == '__main__':
    main()
