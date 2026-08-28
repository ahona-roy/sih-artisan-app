from buyers_data import BUYERS

def match_buyers(product_id, category, location, price):
    city = location.split(",")[0].strip()   # "Jaipur, Rajasthan" -> "Jaipur"
    scored = []

    for buyer in BUYERS:
        score = 0
        if category in buyer["categories"]:
            score += 10
        if buyer["location"] == city:
            score += 5
        scored.append((score, buyer))

    scored.sort(key=lambda x: x[0], reverse=True)
    top = scored[:5]

    return {
        "recommended_buyers": [
            {"buyer_id": b["buyer_id"], "name": b["name"]}
            for score, b in top
        ]
    }