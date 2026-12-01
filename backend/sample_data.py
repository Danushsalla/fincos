"""Realistic Indian Rupee (₹) sample dataset and CSV template for MoneyMood."""

from datetime import datetime, timedelta

SAMPLE_MONTHLY_INCOME = 85000.0

CATEGORIES = [
    "Food",
    "Shopping",
    "Transportation",
    "Entertainment",
    "Bills",
    "Healthcare",
    "Education",
    "Travel",
    "Other",
]

ESSENTIAL_CATEGORIES = {"Bills", "Healthcare", "Education", "Transportation"}
DISCRETIONARY_CATEGORIES = {"Food", "Shopping", "Entertainment", "Travel", "Other"}


def get_sample_transactions():
    """Return realistic ₹ sample transactions across the current and previous 2 months.

    Designed to produce a rich, identifiable financial personality
    (Foodie × Smart Planner hybrid with weekend dining & micro-spend insights).
    """
    today = datetime.now().date()

    def days_ago(n: int) -> str:
        return (today - timedelta(days=n)).strftime("%Y-%m-%d")

    return [
        # Current month (recent 28 days)
        {"name": "House Rent & Maintenance", "amount": 22000, "category": "Bills", "date": days_ago(26), "payment_method": "UPI"},
        {"name": "BESCOM Electricity & WiFi", "amount": 2450, "category": "Bills", "date": days_ago(24), "payment_method": "UPI"},
        {"name": "Swiggy Dinner - Biryani Blues", "amount": 680, "category": "Food", "date": days_ago(23), "payment_method": "UPI"},
        {"name": "Blue Tokai Coffee", "amount": 340, "category": "Food", "date": days_ago(22), "payment_method": "Card"},
        {"name": "Uber Auto Commute", "amount": 260, "category": "Transportation", "date": days_ago(21), "payment_method": "UPI"},
        {"name": "BigBasket Weekly Groceries", "amount": 2850, "category": "Food", "date": days_ago(20), "payment_method": "UPI"},
        {"name": "Myntra Casual Sneakers", "amount": 3499, "category": "Shopping", "date": days_ago(19), "payment_method": "Credit Card"},
        {"name": "Zomato Lunch - Bowl Company", "amount": 420, "category": "Food", "date": days_ago(18), "payment_method": "UPI"},
        {"name": "Namma Metro Smart Card Recharge", "amount": 800, "category": "Transportation", "date": days_ago(17), "payment_method": "UPI"},
        {"name": "Netflix & Spotify Subscriptions", "amount": 848, "category": "Entertainment", "date": days_ago(15), "payment_method": "Credit Card"},
        {"name": "Third Wave Coffee & Croissant", "amount": 490, "category": "Food", "date": days_ago(14), "payment_method": "UPI"},
        {"name": "Apollo Pharmacy Vitamins", "amount": 920, "category": "Healthcare", "date": days_ago(13), "payment_method": "UPI"},
        {"name": "Udemy AI Engineering Course", "amount": 1299, "category": "Education", "date": days_ago(12), "payment_method": "Card"},
        {"name": "Weekend Brunch at Truffles", "amount": 1650, "category": "Food", "date": days_ago(10), "payment_method": "Credit Card"},
        {"name": "PVR IMAX Movie + Popcorn", "amount": 1180, "category": "Entertainment", "date": days_ago(9), "payment_method": "UPI"},
        {"name": "Amazon Home Desk Lamp", "amount": 1899, "category": "Shopping", "date": days_ago(8), "payment_method": "Credit Card"},
        {"name": "Swiggy Instamart Late Night Snacks", "amount": 390, "category": "Food", "date": days_ago(6), "payment_method": "UPI"},
        {"name": "HPCL Petrol Refill", "amount": 1500, "category": "Transportation", "date": days_ago(5), "payment_method": "UPI"},
        {"name": "Zomato Friday Pizza Night", "amount": 960, "category": "Food", "date": days_ago(3), "payment_method": "UPI"},
        {"name": "Chai Point Evening Tea", "amount": 180, "category": "Food", "date": days_ago(2), "payment_method": "UPI"},
        {"name": "Mobile Postpaid Bill", "amount": 799, "category": "Bills", "date": days_ago(1), "payment_method": "UPI"},

        # Previous month (~35 to 58 days ago)
        {"name": "House Rent & Maintenance", "amount": 22000, "category": "Bills", "date": days_ago(56), "payment_method": "UPI"},
        {"name": "Electricity & Broadband", "amount": 2300, "category": "Bills", "date": days_ago(53), "payment_method": "UPI"},
        {"name": "Coorg Weekend Homestay", "amount": 5400, "category": "Travel", "date": days_ago(50), "payment_method": "Credit Card"},
        {"name": "Zomato North Indian Thali", "amount": 540, "category": "Food", "date": days_ago(47), "payment_method": "UPI"},
        {"name": "BigBasket Monthly Staples", "amount": 3100, "category": "Food", "date": days_ago(44), "payment_method": "UPI"},
        {"name": "Nykaa Grooming Essentials", "amount": 1450, "category": "Shopping", "date": days_ago(41), "payment_method": "UPI"},
        {"name": "Cult.fit Monthly Pass", "amount": 1600, "category": "Healthcare", "date": days_ago(38), "payment_method": "Card"},
        {"name": "Swiggy Sushi & Ramen", "amount": 1240, "category": "Food", "date": days_ago(35), "payment_method": "Credit Card"},

        # Two months ago (~65 to 85 days ago)
        {"name": "House Rent & Maintenance", "amount": 22000, "category": "Bills", "date": days_ago(84), "payment_method": "UPI"},
        {"name": "BESCOM & Fiber Internet", "amount": 2250, "category": "Bills", "date": days_ago(80), "payment_method": "UPI"},
        {"name": "Zomato Weekend Feast", "amount": 1480, "category": "Food", "date": days_ago(75), "payment_method": "UPI"},
        {"name": "Uber Intercity Cab", "amount": 1950, "category": "Transportation", "date": days_ago(71), "payment_method": "UPI"},
        {"name": "BookMyShow Standup Comedy", "amount": 999, "category": "Entertainment", "date": days_ago(67), "payment_method": "Card"},
    ]


SAMPLE_CSV_CONTENT = """name,amount,category,date,payment_method
Swiggy Lunch Bowl,450,Food,2026-11-28,UPI
House Rent,22000,Bills,2026-11-01,UPI
Myntra Jacket,2899,Shopping,2026-11-12,Credit Card
Uber Airport Ride,780,Transportation,2026-11-15,UPI
Netflix Subscription,649,Entertainment,2026-11-05,Credit Card
Apollo Pharmacy,560,Healthcare,2026-11-18,UPI
Coursera Certification,1999,Education,2026-11-20,Card
Goa Flight Booking,6400,Travel,2026-11-22,Credit Card
"""

