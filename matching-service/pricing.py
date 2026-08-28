from pricing_data import PRICING_TABLE

def suggest_price(category, material, size, location):
    # 1. try exact match: category + material + size
    # 2. if none, try category + size
    # 3. if none, try category alone
    # 4. if none, use a default range
    
    # then:
    suggested = (min_price + max_price) // 2
    
    return {
        "suggested_price_range": {"min": min_price, "max": max_price},
        "suggested_price": suggested,
        "reasoning": "..."
    }