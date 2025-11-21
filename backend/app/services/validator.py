from typing import List, Dict, Tuple
from app.utils.normalizer import compare_specs, normalize_specification

def validate_specs(its_item: Dict, quote_item: Dict) -> List[Dict]:
    """
    Validate quotation specs against ITS requirements.
    Returns a list of validation results for each field.
    """
    validations = []
    fields = ['specification', 'price', 'quality', 'delivery_period', 'warranty']

    for field in fields:
        its_value = its_item.get(field, "").strip()
        quote_value = quote_item.get(field, "").strip()

        # Skip if either value is empty
        if not its_value or not quote_value:
            continue

        # For specification field, use normalized comparison
        if field == 'specification':
            is_compliant, reason = compare_specs(its_value, quote_value)
        else:
            # For other fields, just check if they match
            is_compliant = its_value.lower() == quote_value.lower()
            reason = "exact_match" if is_compliant else "mismatch"

        validation = {
            'field': field,
            'its_value': its_value,
            'quote_value': quote_value,
            'is_compliant': is_compliant,
            'reason': reason
        }
        validations.append(validation)

    return validations

def get_compliance_status(validations: List[Dict]) -> Tuple[str, List[str]]:
    """
    Determine overall compliance status.
    Returns (status, list of non-compliant fields)
    """
    non_compliant_fields = []

    for validation in validations:
        if not validation['is_compliant']:
            non_compliant_fields.append(validation['field'])

    if not non_compliant_fields:
        return 'compliant', []
    else:
        return 'non_compliant', non_compliant_fields

def validate_all_matches(matches: List[Dict]) -> Dict:
    """
    Validate all matches and return comprehensive validation report
    """
    report = {
        'total_matches': len(matches),
        'compliant_matches': 0,
        'non_compliant_matches': 0,
        'match_details': []
    }

    for match in matches:
        its_item = match['its_item']
        quote_item = match['quote_item']

        validations = validate_specs(its_item, quote_item)
        compliance_status, non_compliant = get_compliance_status(validations)

        is_compliant = compliance_status == 'compliant'
        if is_compliant:
            report['compliant_matches'] += 1
        else:
            report['non_compliant_matches'] += 1

        report['match_details'].append({
            'its_item_name': its_item.get('item_name'),
            'quote_item_name': quote_item.get('item_name'),
            'match_score': match.get('match_score'),
            'match_type': match.get('match_type'),
            'is_compliant': is_compliant,
            'non_compliant_fields': non_compliant,
            'validations': validations
        })

    return report
