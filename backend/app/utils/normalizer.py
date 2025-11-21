import re

def normalize_ram(value: str) -> str:
    """Normalize RAM specifications to GB format"""
    value = value.lower().strip()

    # Extract numeric value and unit
    match = re.search(r'(\d+(?:\.\d+)?)\s*(mb|gb|tb)?', value)
    if not match:
        return value

    numeric = float(match.group(1))
    unit = match.group(2) or 'gb'

    # Convert to GB
    if unit.lower() == 'mb':
        numeric = numeric / 1024
    elif unit.lower() == 'tb':
        numeric = numeric * 1024

    # Return as clean GB value
    if numeric == int(numeric):
        return f"{int(numeric)}GB"
    return f"{numeric:.2f}GB".rstrip('0').rstrip('.')

def normalize_storage(value: str) -> str:
    """Normalize storage specifications"""
    value = value.lower().strip()

    match = re.search(r'(\d+(?:\.\d+)?)\s*(kb|mb|gb|tb)?', value)
    if not match:
        return value

    numeric = float(match.group(1))
    unit = match.group(2) or 'gb'

    # Convert to GB
    if unit.lower() == 'kb':
        numeric = numeric / (1024 * 1024)
    elif unit.lower() == 'mb':
        numeric = numeric / 1024
    elif unit.lower() == 'tb':
        numeric = numeric * 1024

    if numeric >= 1024:
        return f"{numeric / 1024:.2f}TB".rstrip('0').rstrip('.')

    if numeric == int(numeric):
        return f"{int(numeric)}GB"
    return f"{numeric:.2f}GB".rstrip('0').rstrip('.')

def normalize_specification(spec: str) -> str:
    """General specification normalization"""
    # Remove extra whitespace
    spec = ' '.join(spec.split())

    # Standardize common abbreviations
    replacements = {
        r'\bram\b': 'RAM',
        r'\bssd\b': 'SSD',
        r'\bhdd\b': 'HDD',
        r'\bcpu\b': 'CPU',
        r'\bgpu\b': 'GPU',
        r'\bof\b': '',  # Remove "of" (e.g., "32 GB of RAM")
    }

    result = spec
    for pattern, replacement in replacements.items():
        result = re.sub(pattern, replacement, result, flags=re.IGNORECASE)

    # Clean up spacing after replacements
    result = ' '.join(result.split())
    return result.strip()

def compare_specs(its_spec: str, quote_spec: str) -> tuple[bool, str]:
    """
    Compare two specifications and determine compliance.
    Returns (is_compliant, reason)
    """
    its_norm = normalize_specification(its_spec)
    quote_norm = normalize_specification(quote_spec)

    if its_norm.lower() == quote_norm.lower():
        return True, "exact_match"

    # Try to extract numeric values for comparison
    its_match = re.search(r'(\d+(?:\.\d+)?)', its_norm)
    quote_match = re.search(r'(\d+(?:\.\d+)?)', quote_norm)

    if its_match and quote_match:
        its_value = float(its_match.group(1))
        quote_value = float(quote_match.group(1))

        if quote_value >= its_value:
            return True, "meets_or_exceeds"
        else:
            return False, "below_requirement"

    # Default: not comparable
    return False, "incomparable"
