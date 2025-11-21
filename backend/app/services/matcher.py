from fuzzywuzzy import fuzz
from typing import List, Dict, Tuple
from difflib import SequenceMatcher

def exact_match(its_item_name: str, quote_item_name: str) -> bool:
    """Check for exact name match (case-insensitive)"""
    return its_item_name.lower().strip() == quote_item_name.lower().strip()

def fuzzy_match_score(its_item_name: str, quote_item_name: str) -> float:
    """Calculate fuzzy match score using token_set_ratio for better results"""
    score = fuzz.token_set_ratio(its_item_name.lower(), quote_item_name.lower())
    return score / 100.0  # Normalize to 0-1

def match_items(
    its_items: List[Dict],
    quotation_items: List[Dict],
    exact_threshold: float = 1.0,
    fuzzy_threshold: float = 0.8
) -> Tuple[List[Dict], List[Dict], List[Dict]]:
    """
    Match quotation items to ITS items.
    Returns (matches, unmatched_its, unmatched_quotations)
    """
    matches = []
    matched_its_ids = set()
    matched_quote_ids = set()

    # First pass: exact matches
    for its_item in its_items:
        for q_idx, quote_item in enumerate(quotation_items):
            if exact_match(its_item['item_name'], quote_item['item_name']):
                matches.append({
                    'its_item': its_item,
                    'quote_item': quote_item,
                    'match_score': 1.0,
                    'match_type': 'exact'
                })
                matched_its_ids.add(its_item.get('id'))
                matched_quote_ids.add(quote_item.get('id'))
                break

    # Second pass: fuzzy matches for unmatched ITS items
    for its_item in its_items:
        if its_item.get('id') in matched_its_ids:
            continue

        best_match = None
        best_score = fuzzy_threshold

        for q_idx, quote_item in enumerate(quotation_items):
            if quote_item.get('id') in matched_quote_ids:
                continue

            score = fuzzy_match_score(its_item['item_name'], quote_item['item_name'])
            if score > best_score:
                best_score = score
                best_match = quote_item
                best_match_idx = q_idx

        if best_match:
            matches.append({
                'its_item': its_item,
                'quote_item': best_match,
                'match_score': best_score,
                'match_type': 'fuzzy'
            })
            matched_its_ids.add(its_item.get('id'))
            matched_quote_ids.add(best_match.get('id'))

    # Find unmatched items
    unmatched_its = [item for item in its_items if item.get('id') not in matched_its_ids]
    unmatched_quotes = [item for item in quotation_items if item.get('id') not in matched_quote_ids]

    return matches, unmatched_its, unmatched_quotes

def get_match_status(matches: List[Dict]) -> str:
    """Determine overall match status"""
    if not matches:
        return "no_matches"

    exact_count = sum(1 for m in matches if m['match_type'] == 'exact')
    fuzzy_count = sum(1 for m in matches if m['match_type'] == 'fuzzy')

    if fuzzy_count == 0 and exact_count > 0:
        return "all_exact"
    elif exact_count > 0:
        return "mixed"
    else:
        return "fuzzy_only"
