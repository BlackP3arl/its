from typing import List, Dict
from jinja2 import Template

def generate_html_table(its_items: List[Dict], quotations: List[Dict]) -> str:
    """
    Generate HTML comparison table.
    quotations is a list of dicts: {supplier_name, line_items, matches}
    """
    html_template = """
    <table class="comparison-table" border="1" cellpadding="10" cellspacing="0" style="width: 100%; border-collapse: collapse;">
        <thead>
            <tr style="background-color: #f0f0f0;">
                <th style="border: 1px solid #ddd; padding: 8px;">ITS Items</th>
                {% for quotation in quotations %}
                <th style="border: 1px solid #ddd; padding: 8px;">{{ quotation.supplier_name }}</th>
                {% endfor %}
            </tr>
        </thead>
        <tbody>
            {% for its_item in its_items %}
            <tr>
                <td style="border: 1px solid #ddd; padding: 8px; background-color: #f9f9f9;">
                    <strong>{{ its_item.item_name }}</strong><br/>
                    <small>{{ its_item.specification }}</small><br/>
                    {% if its_item.price %}<small>Price: {{ its_item.price }}</small><br/>{% endif %}
                    {% if its_item.quality %}<small>Quality: {{ its_item.quality }}</small><br/>{% endif %}
                    {% if its_item.delivery_period %}<small>Delivery: {{ its_item.delivery_period }}</small><br/>{% endif %}
                    {% if its_item.warranty %}<small>Warranty: {{ its_item.warranty }}</small>{% endif %}
                </td>
                {% for quotation in quotations %}
                <td style="border: 1px solid #ddd; padding: 8px; {% if quotation.matching_items[its_item.id] is none %}background-color: #ffcccc;{% elif quotation.matching_items[its_item.id].is_compliant == false %}background-color: #ffe6e6;{% else %}background-color: #e6ffe6;{% endif %}">
                    {% set match = quotation.matching_items.get(its_item.id) %}
                    {% if match %}
                        <strong>{{ match.item_name }}</strong><br/>
                        <small>{{ match.specification }}</small><br/>
                        {% if match.price %}<small>Price: {{ match.price }}</small><br/>{% endif %}
                        {% if match.quality %}<small>Quality: {{ match.quality }}</small><br/>{% endif %}
                        {% if match.delivery_period %}<small>Delivery: {{ match.delivery_period }}</small><br/>{% endif %}
                        {% if match.warranty %}<small>Warranty: {{ match.warranty }}</small>{% endif %}
                        {% if match.is_compliant == false %}<br/><strong style="color: red;">⚠ Non-Compliant</strong>{% endif %}
                    {% else %}
                        <span style="color: red; font-weight: bold;">NA</span>
                    {% endif %}
                </td>
                {% endfor %}
            </tr>
            {% endfor %}
        </tbody>
    </table>
    """

    template = Template(html_template)
    return template.render(its_items=its_items, quotations=quotations)

def generate_comparison_data(
    its_document: Dict,
    quotation_documents: List[Dict],
    matches_by_quotation: Dict
) -> Dict:
    """
    Generate structured comparison data.
    matches_by_quotation: {quotation_id: {its_item_id: match_info}}
    """
    its_items = its_document.get('line_items', [])

    quotations = []
    for quotation in quotation_documents:
        quotation_matches = matches_by_quotation.get(quotation['id'], {})

        # Build matching items dict
        matching_items = {}
        for its_item in its_items:
            match_info = quotation_matches.get(its_item['id'])
            matching_items[its_item['id']] = match_info

        quotations.append({
            'id': quotation['id'],
            'supplier_name': quotation.get('supplier_name', 'Unknown'),
            'line_items': quotation.get('line_items', []),
            'matching_items': matching_items
        })

    html_table = generate_html_table(its_items, quotations)

    return {
        'its_items': its_items,
        'quotations': quotations,
        'html_table': html_table
    }

def format_comparison_row(its_item: Dict, matches: List[Dict]) -> Dict:
    """Format a single comparison row"""
    return {
        'its_item': its_item,
        'quotation_matches': matches
    }
