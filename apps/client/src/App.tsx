import { useState } from "react";
import { CheckIcon } from "@momo/icons";
import "@momo/tokens/styles.css";
import { Button } from "@momo/ui";
import "./App.css";

export default function App() {
  const [count, setCount] = useState(0);

  return (
    <main>
      <h1>MOMO</h1>
      <Button className="counter" onClick={() => setCount(count + 1)}>
        <CheckIcon />
        클릭 {count}회
      </Button>
    </main>
  );
}
