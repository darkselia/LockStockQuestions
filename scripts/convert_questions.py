"""CSV-to-JSON converter for LockStockQuestions data."""

import argparse
import csv
import json
import re
from pathlib import Path
from typing import Any, Dict, Iterable, Optional


def parse_tags(value: Optional[str], allowed: set[str]) -> list[str]:
    tags = list(dict.fromkeys(tag.strip() for tag in (value or "").split("|") if tag.strip()))
    unknown = set(tags) - allowed
    if unknown:
        raise ValueError(f"Unknown tags: {', '.join(sorted(unknown))}")
    return tags


def normalize_text(value: Optional[str]) -> Optional[str]:
    if value is None:
        return None
    stripped = value.strip()
    return stripped or None


def parse_int(value: Optional[str]) -> Optional[int]:
    normalized = normalize_text(value)
    if normalized is None:
        return None
    try:
        return int(normalized)
    except ValueError:
        return None


def parse_answer(value: Optional[str]) -> Optional[Any]:
    normalized = normalize_text(value)
    if normalized is None:
        return None
    try:
        return int(normalized)
    except ValueError:
        return normalized


def build_grouped_questions(rows: Iterable[Dict[str, str]]) -> tuple[dict, dict, set[int]]:
    grouped: Dict[int, list] = {}
    authors = {}
    question_ids = set()
    for line, row in enumerate(rows, 2):
        if not any(value.strip() for value in row.values() if value):
            continue
        video_id = parse_int(row.get("video-id"))
        question_id = parse_int(row.get("question-id"))
        if question_id is None or question_id in question_ids or (row.get("video-id") and video_id is None):
            raise ValueError(f"questions.csv, строка {line}: неверный или повторный ID")
        question_ids.add(question_id)
        question_record = {
            "question-id": question_id,
            "question": row.get("question", "").strip(),
            "hint1": normalize_text(row.get("hint1")),
            "hint2": normalize_text(row.get("hint2")),
            "answer": parse_answer(row.get("answer")),
            "answer-comm": normalize_text(row.get("answer-comm")),
        }
        if tags := parse_tags(row.get("tags"), {"adult", "video"}):
            question_record["tags"] = tags
        if video_id is None:
            if not question_record["question"] or not isinstance(question_record["answer"], int):
                raise ValueError(f"questions.csv, строка {line}: нужны текст вопроса и целочисленный ответ")
            authors[question_id] = question_record
        else:
            grouped.setdefault(video_id, []).append(question_record)
    return grouped, authors, question_ids


def build_collections(rows, question_ids):
    collections = {}
    for line, row in enumerate(rows, 2):
        key = normalize_text(row.get("id"))
        if not key:
            if any(normalize_text(value) for value in row.values()):
                raise ValueError(f"catalog.csv, строка {line}: укажите код подборки в первой колонке")
            continue
        if parse_int(key) is not None:
            continue
        title = normalize_text(row.get("title"))
        ids = [parse_int(value) for value in (row.get("question-ids") or "").split("|")]
        if not re.fullmatch(r"[a-z][a-z0-9]*(?:[-][a-z0-9]+)*", key):
            raise ValueError(f"catalog.csv, строка {line}: неверный код {key!r}. Пример: new-year")
        if key in collections:
            raise ValueError(f"catalog.csv, строка {line}: повторный код подборки {key!r}")
        if not title:
            raise ValueError(f"catalog.csv, строка {line}: укажите название подборки {key!r} в колонке title")
        if not set(ids) <= question_ids or len(ids) != len(set(ids)):
            raise ValueError(f"catalog.csv, строка {line}: неизвестный или повторный ID вопроса")
        collections[key] = {"title": title, "questionIds": ids}
    return collections


def build_episode_metadata(rows: Iterable[Dict[str, str]], episode_ids: set[int]) -> dict:
    metadata = {}
    for row in rows:
        if not any(value.strip() for value in row.values() if value):
            continue
        video_id = parse_int(row.get("video-id"))
        if video_id not in episode_ids or video_id in metadata:
            raise ValueError(f"Unknown or duplicate episode: {row.get('video-id')}")
        episode = {}
        if tags := parse_tags(row.get("tags"), {"new-year"}):
            episode["tags"] = tags
        if video_url := normalize_text(row.get("video-url")):
            episode["video-url"] = video_url
        metadata[video_id] = episode
    return metadata


def main() -> None:
    parser = argparse.ArgumentParser(description="Convert a semicolon CSV of LockStock questions into JSON grouped by video-id.")
    parser.add_argument(
        "--csv-path",
        type=Path,
        default=Path("./data/questions.csv"),
        help="Path to the source questions.csv",
    )
    parser.add_argument(
        "--json-path",
        type=Path,
        default=Path("./data/questions.json"),
        help="Path where the JSON dump will be written",
    )
    parser.add_argument("--episodes-csv-path", type=Path, help="Optional path to episodes.csv")
    args = parser.parse_args()

    with args.csv_path.open(encoding="utf-8-sig", newline="") as csv_file:
        reader = csv.DictReader(csv_file, delimiter=";")
        data, authors, question_ids = build_grouped_questions(reader)

    catalog_path = args.csv_path.with_name("catalog.csv")
    episodes_path = args.episodes_csv_path or (catalog_path if catalog_path.exists() else args.csv_path.with_name("episodes.csv"))
    episodes_json = args.json_path.with_name("episodes.json")
    collections_json = args.json_path.with_name("collections.json")
    episodes = None
    if args.episodes_csv_path or episodes_path.exists():
        if args.json_path.resolve() in {episodes_json.resolve(), collections_json.resolve()}:
            parser.error("--json-path must differ from the generated metadata files")
        with episodes_path.open(encoding="utf-8-sig", newline="") as csv_file:
            reader = csv.DictReader(csv_file, delimiter=";")
            rows = list(reader)
            fields = reader.fieldnames or []
            if "id" in fields or "question-ids" in fields:
                if "id" not in fields:
                    rows = [dict(row, id=row.get("video-id")) for row in rows]
                collections = build_collections(rows, question_ids)
                rows = [dict(row, **{"video-id": row["id"]}) for row in rows if parse_int(row["id"]) is not None]
            else:
                collections = {}
            episodes = build_episode_metadata(rows, set(data))

    args.json_path.parent.mkdir(parents=True, exist_ok=True)
    with args.json_path.open("w", encoding="utf-8") as out_file:
        json.dump(data, out_file, ensure_ascii=False, indent=2)
    if episodes is not None:
        with episodes_json.open("w", encoding="utf-8") as out_file:
            json.dump(episodes, out_file, ensure_ascii=False, indent=2)
            out_file.write("\n")
        with collections_json.open("w", encoding="utf-8") as out_file:
            json.dump({"collections": collections, "authorQuestions": authors}, out_file, ensure_ascii=False, indent=2)
            out_file.write("\n")


if __name__ == "__main__":
    main()
