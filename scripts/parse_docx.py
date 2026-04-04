"""
キャリア図鑑docxから40人分のストーリーをJSON化するスクリプト

Usage: python3 scripts/parse_docx.py
"""
import json
import re
from docx import Document

DOCX_PATH = "docs/キャリア図鑑本　紙入稿用_20251130v10千木良.docx"
OUTPUT_PATH = "data/stories.json"

# 章の割り当て（番号 → 章名）
CHAPTER_MAP = {
    range(1, 10): "社内キャリア",       # 01-09
    range(10, 14): "社内キャリア",      # 10-13 (推定、後で調整)
}

# docxから章見出し（Heading 1）を探して正確にマッピングする
CHAPTERS = [
    {"title": "社内でキャリアを積み上げる", "name": "社内キャリア"},
    {"title": "転職という選択", "name": "転職"},
    {"title": "起業・副業", "name": "起業・副業・フリーランス"},
    {"title": "パートナー転勤でキャリアチェンジ", "name": "パートナー転勤"},
    {"title": "男性のキャリア選択", "name": "男性のキャリア"},
    {"title": "多様な職業と子育て", "name": "多様な職業と子育て"},
]


def find_chapter_boundaries(doc):
    """Heading 1 で章の境界を特定する"""
    boundaries = []
    for i, para in enumerate(doc.paragraphs):
        if para.style and "Heading 1" in para.style.name:
            text = para.text.strip()
            for ch in CHAPTERS:
                if ch["title"] in text or text in ch["title"] or any(
                    word in text for word in ch["title"].split("・")
                ):
                    boundaries.append({"index": i, "chapter": ch["name"]})
                    break
    return boundaries


def find_story_boundaries(doc):
    """Heading 2 でストーリーの境界を特定する"""
    boundaries = []
    for i, para in enumerate(doc.paragraphs):
        if para.style and para.style.name == "Heading 2" and para.text.strip():
            text = para.text.strip()
            # 番号付きのストーリーを検出（01-40）
            match = re.match(r"(\d{2})\s*", text.replace("　", " "))
            if match:
                num = int(match.group(1))
                boundaries.append({"index": i, "number": num, "title": text})
    return boundaries


def get_chapter_for_story(story_index, chapter_boundaries):
    """ストーリーの段落位置から所属する章を判定"""
    chapter = "不明"
    for cb in chapter_boundaries:
        if story_index > cb["index"]:
            chapter = cb["chapter"]
    return chapter


def extract_list_items(paragraphs, start, end):
    """List Paragraphスタイルの段落からキー:値を抽出"""
    items = {}
    for i in range(start, end):
        para = paragraphs[i]
        if para.style and para.style.name == "List Paragraph":
            text = para.text.strip()
            # 全角コロンまたは半角コロンで分割
            for sep in ["：", ":"]:
                if sep in text:
                    key, val = text.split(sep, 1)
                    items[key.strip()] = val.strip()
                    break
    return items


def extract_normal_text(paragraphs, start, end):
    """Normal スタイルの段落からテキストを結合"""
    texts = []
    for i in range(start, end):
        para = paragraphs[i]
        if para.style and para.style.name == "Normal" and para.text.strip():
            texts.append(para.text.strip())
    return "\n".join(texts)


def find_section_boundaries(paragraphs, start, end):
    """ストーリー内のセクション境界を検出"""
    sections = {}
    section_markers = ["基本情報", "キャリア", "モチベーショングラフ", "読者へのメッセージ", "価値観・ライフスタイル"]

    for i in range(start, end):
        text = paragraphs[i].text.strip()
        for marker in section_markers:
            if text == marker or text.startswith(marker):
                sections[marker] = i
                break

    return sections


def parse_story(paragraphs, start, end, number, title, chapter):
    """1人分のストーリーをパース"""
    sections = find_section_boundaries(paragraphs, start, end)

    # セクションの順番でソート
    section_order = ["基本情報", "キャリア", "モチベーショングラフ", "読者へのメッセージ", "価値観・ライフスタイル"]
    section_ranges = {}

    sorted_sections = sorted(sections.items(), key=lambda x: x[1])
    for idx, (name, pos) in enumerate(sorted_sections):
        next_pos = sorted_sections[idx + 1][1] if idx + 1 < len(sorted_sections) else end
        section_ranges[name] = (pos, next_pos)

    # 基本情報
    profile = {"name": "", "familyStructure": "", "region": "", "partnershipScore": "", "childcareSupport": ""}
    if "基本情報" in section_ranges:
        s, e = section_ranges["基本情報"]
        items = extract_list_items(paragraphs, s, e)
        profile["name"] = items.get("氏名", items.get("仮名", ""))
        profile["familyStructure"] = items.get("家族構成", "")
        profile["region"] = items.get("地域", "")
        profile["partnershipScore"] = items.get("パートナーシップ度", "")
        profile["childcareSupport"] = items.get("子育て時の協力者", items.get("子育て協力者", ""))
        # 基本情報のサブタイトル（Normal段落）
        profile["subtitle"] = ""
        for i in range(s + 1, min(s + 3, e)):
            para = paragraphs[i]
            if para.style and para.style.name == "Normal" and para.text.strip() and para.text.strip() != "基本情報":
                profile["subtitle"] = para.text.strip()
                break

    # キャリア
    career = {"industries": [], "occupations": [], "qualifications": [], "jobChangeCount": "", "futureCareer": "", "summary": ""}
    if "キャリア" in section_ranges:
        s, e = section_ranges["キャリア"]
        items = extract_list_items(paragraphs, s, e)
        career["industries"] = [x.strip() for x in items.get("経験業種", "").split("、") if x.strip()]
        career["occupations"] = [x.strip() for x in items.get("経験職種", "").replace("、", "、").split("、") if x.strip()]
        # 全角カンマも処理
        if len(career["occupations"]) == 1 and "，" in career["occupations"][0]:
            career["occupations"] = [x.strip() for x in career["occupations"][0].split("，")]
        career["qualifications"] = [x.strip() for x in items.get("資格", "").split("、") if x.strip()]
        career["jobChangeCount"] = items.get("転職回数", "")
        career["futureCareer"] = items.get("今後のキャリア", "")
        # キャリアの本文
        normal_texts = []
        for i in range(s, e):
            para = paragraphs[i]
            if para.style and para.style.name == "Normal" and para.text.strip():
                text = para.text.strip()
                if text not in ["キャリア", "キャリア　"] and not any(text.startswith(m) for m in ["基本情報", "モチベーション", "読者への", "価値観"]):
                    normal_texts.append(text)
        career["summary"] = "\n".join(normal_texts[1:]) if len(normal_texts) > 1 else "\n".join(normal_texts)

    # モチベーショングラフ
    motivation = ""
    if "モチベーショングラフ" in section_ranges:
        s, e = section_ranges["モチベーショングラフ"]
        texts = []
        for i in range(s + 1, e):
            para = paragraphs[i]
            if para.style and para.style.name == "Normal" and para.text.strip():
                text = para.text.strip()
                if text not in ["モチベーショングラフ", "モチベーショングラフ　"]:
                    texts.append(text)
        motivation = "\n".join(texts)

    # 読者へのメッセージ
    message = ""
    if "読者へのメッセージ" in section_ranges:
        s, e = section_ranges["読者へのメッセージ"]
        texts = []
        for i in range(s + 1, e):
            para = paragraphs[i]
            if para.style and para.style.name == "Normal" and para.text.strip():
                text = para.text.strip()
                if text not in ["読者へのメッセージ", "読者へのメッセージ　"]:
                    texts.append(text)
        message = "\n".join(texts)

    # 価値観・ライフスタイル
    lifestyle = {"personality": "", "favoriteWords": "", "hobbies": "", "parentingGoal": ""}
    if "価値観・ライフスタイル" in section_ranges:
        s, e = section_ranges["価値観・ライフスタイル"]
        items = extract_list_items(paragraphs, s, e)
        lifestyle["personality"] = items.get("性格", "")
        lifestyle["favoriteWords"] = items.get("好きな言葉", "")
        lifestyle["hobbies"] = items.get("趣味", "")
        lifestyle["parentingGoal"] = items.get("子育てのＧｏａｌ像", items.get("子育てのGoal像", ""))

    # タイトルから番号部分を除去して整形
    clean_title = re.sub(r"^\d{2}\s*", "", title.replace("　", " ")).strip()

    return {
        "id": number,
        "title": clean_title,
        "chapter": chapter,
        "profile": profile,
        "career": career,
        "motivationGraph": motivation,
        "message": message,
        "lifestyle": lifestyle,
    }


def main():
    doc = Document(DOCX_PATH)
    paragraphs = doc.paragraphs

    chapter_boundaries = find_chapter_boundaries(doc)
    story_boundaries = find_story_boundaries(doc)

    print(f"Found {len(chapter_boundaries)} chapters")
    for cb in chapter_boundaries:
        print(f"  Chapter: {cb['chapter']} (at paragraph {cb['index']})")

    print(f"Found {len(story_boundaries)} stories")

    stories = []
    for idx, sb in enumerate(story_boundaries):
        start = sb["index"]
        end = story_boundaries[idx + 1]["index"] if idx + 1 < len(story_boundaries) else len(paragraphs)
        chapter = get_chapter_for_story(start, chapter_boundaries)

        story = parse_story(paragraphs, start, end, sb["number"], sb["title"], chapter)
        # 01番（千木良さん）は「はじめに」の後で章未割り当てだが、社内キャリア→起業の経歴
        if story["id"] == 1 and story["chapter"] == "不明":
            story["chapter"] = "社内キャリア"
        stories.append(story)

        # 進捗表示
        name = story["profile"]["name"] or "不明"
        print(f"  [{sb['number']:02d}] {name} - {chapter} - sections: {len([v for v in [story['motivationGraph'], story['message']] if v])}/2")

    # JSON出力
    with open(OUTPUT_PATH, "w", encoding="utf-8") as f:
        json.dump(stories, f, ensure_ascii=False, indent=2)

    print(f"\nSaved {len(stories)} stories to {OUTPUT_PATH}")


if __name__ == "__main__":
    main()
