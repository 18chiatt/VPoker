from PIL import Image
import os

# ==== CONFIGURE THESE ====
input_path = "8BitDeck.png"   # your image
output_dir = "public"

card_width = 142   # width of one card (adjust)
card_height = 190  # height of one card (adjust)

cols = 13   # cards per row (A -> K)
rows = 4    # suits (Hearts, Clubs, Diamonds, Spades)

x_offset = 0   # left margin before first card
y_offset = 0   # top margin before first row

x_spacing = 0  # horizontal spacing between cards
y_spacing = 0  # vertical spacing between rows

# ========================
ranks = [
    "Two", "Three", "Four", "Five", "Six", "Seven",
    "Eight", "Nine", "Ten", "Jack", "Queen", "King", "Ace"
]

# Match your SUIT keys exactly (and order in your image)
suits = ["Hearts", "Clubs", "Diamonds", "Spades"]

os.makedirs(output_dir, exist_ok=True)

img = Image.open(input_path)

for row in range(rows):
    count = 1
    for col in range(cols):
        left = x_offset + col * (card_width + x_spacing)
        top = y_offset + row * (card_height + y_spacing)
        right = left + card_width
        bottom = top + card_height

        card = img.crop((left, top, right, bottom))

        filename = f"{ranks[col]}_{suits[row]}.png"
        card.save(os.path.join(output_dir, filename))
        count = count + 1
        # if count == 5:
        #     card.show()
        #     break




print("Done! Cards saved to:", output_dir)