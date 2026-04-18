import {
  useCallback,
  useState,
  type Dispatch,
  type SetStateAction,
} from "react";
import "./App.css";
import {
  FACEDOWN_CARD,
  RESULTS,
  createHand,
  deal,
  draw,
  identifyHand,
  toggleHold,
  type Card,
  type DisplayCard,
  type Hand,
} from "./deck";

type Balance = { curr: number; delta: number };

function App() {
  const [hand, setHand] = useState<Hand>(() => createHand());
  const [total, setTotal] = useState<Balance>({ curr: 100, delta: 0 });
  console.log(hand);

  const updateTotal = useCallback(
    (delta: number) => {
      setTotal((curr: Balance) => ({
        curr: curr.curr + delta,
        delta: delta === 0 ? curr.delta : delta,
      }));
    },
    [setTotal],
  );

  return (
    <>
      <HandDisplay
        hand={hand}
        toggleKept={(card) => setHand(toggleHold(card, hand))}
      />
      <Controls hand={hand} setHand={setHand} updateTotal={updateTotal} />
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <Total total={total} />
      </div>
    </>
  );
}

function Total(props: { total: Balance }) {
  const { total } = props;
  const { curr, delta } = total;
  return (
    <div
      style={{
        fontSize: "60px",
        height: "100px",
        display: "flex",
        alignItems: "center",
      }}
    >
      Balance: {curr}; Change {delta}
    </div>
  );
}

function Controls(props: {
  hand: Hand;
  setHand: Dispatch<SetStateAction<Hand>>;
  updateTotal: (delta: number) => void;
}) {
  const { hand, setHand, updateTotal } = props;
  if (!hand.active.length) {
    // need to deal
    return (
      <button
        onClick={() => {
          setHand(deal(hand!));
          updateTotal(-1);
        }}
      >
        Deal
      </button>
    );
  }
  if (hand.drew) {
    return (
      <button
        onClick={() => {
          setHand(createHand());
          updateTotal(-1);
        }}
      >
        Restart
      </button>
    );
  }

  return (
    <button
      onClick={() => {
        const newHand = draw(hand);
        setHand(newHand);
        updateTotal(identifyHand(newHand.active).payout);
      }}
    >
      Draw
    </button>
  );
}

const slots = [0, 1, 2, 3, 4];

function HandDisplay(props: { hand: Hand; toggleKept: (card: Card) => void }) {
  const { hand, toggleKept } = props;

  const cards: DisplayCard[] = hand?.active ?? [];

  return (
    <div>
      {cards.every((card) => card.type === "Card") ? (
        <CurrResultDisplay hand={hand} />
      ) : null}
      <div style={{ display: "flex", gap: "8px" }}>
        {slots.map((val) => {
          const card = cards[val];
          return (
            <CardDisplay
              drew={hand.drew}
              key={val}
              card={cards[val] || FACEDOWN_CARD}
              kept={hand.kept.includes(card as Card)}
              toggleKept={() => toggleKept(card as Card)}
            />
          );
        })}
      </div>
    </div>
  );
}

function CurrResultDisplay(props: { hand: Hand }) {
  const { hand } = props;
  if (hand.active.length !== 5) {
    return <div style={{ height: "200px", width: "100%" }}></div>;
  }
  const currReward = identifyHand(hand.active);
  return (
    <div
      style={{
        height: "200px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {(hand.drew || currReward !== RESULTS.LOSS) && (
        <div style={{ fontSize: "70px" }}>{currReward.name}</div>
      )}
    </div>
  );
}

const CARD_WIDTH = 210;

const CARD_HEIGHT = 290;

function CardDisplay(props: {
  card: DisplayCard;
  kept: boolean;
  toggleKept: () => void;
  drew: boolean;
}) {
  const { card, kept, toggleKept, drew } = props;
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 10,
        marginBottom: 60,
      }}
    >
      <div style={{ height: "20px", color: "white" }}>{kept ? "Held" : ""}</div>
      <div
        style={{
          width: CARD_WIDTH,
          height: CARD_HEIGHT,
          backgroundColor: "white",
          borderRadius: "12px",
        }}
      >
        <div
          style={{
            width: CARD_WIDTH,
            height: CARD_HEIGHT,
            backgroundImage:
              card.type === "Facedown" ? "url(/back.png)" : calcUrl(card),
            backgroundSize: "cover",
          }}
        ></div>
      </div>
      {card.type === "Card" ? (
        <button onClick={toggleKept} disabled={drew}>
          {kept ? "Un-Hold" : "Hold"}
        </button>
      ) : (
        <div style={{ height: "20px" }}> </div>
      )}
    </div>
  );
}

function calcUrl(card: Card) {
  return `url(/${card.rank}_${card.suit}.png)`;
}

export default App;
