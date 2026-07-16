import { useState, useEffect } from "react";
import PixelBox from "./PixelBox";
import { C, PX, pixBtn } from "../theme";
import { fetchRandomQuote } from "../api";

export default function QuoteWidget() {
  const [quote, setQuote] = useState(null);
  const [loading, setLoading] = useState(false);

  const loadQuote = async () => {
    setLoading(true);
    try {
      const q = await fetchRandomQuote();
      setQuote(q);
    } catch (err) {
      console.error("Quote fetch failed:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadQuote(); }, []);

  return (
    <PixelBox title="NPC WISDOM" titleColor={C.cyan} color={C.blue}>
      <div style={{ padding: "8px 0" }}>
        {quote ? (
          <>
            <div style={{
              fontFamily: PX, fontSize: 8, lineHeight: 2, color: C.text,
              marginBottom: 12, minHeight: 60,
            }}>
              "{quote.text}"
            </div>
            <div style={{ fontFamily: PX, fontSize: 7, color: C.cyan }}>
              - {quote.author}
            </div>
          </>
        ) : (
          <div style={{ fontFamily: PX, fontSize: 7, color: C.dim }}>
            {loading ? "LOADING..." : "NO QUOTE AVAILABLE"}
          </div>
        )}
        <button
          onClick={loadQuote}
          disabled={loading}
          style={{ ...pixBtn(C.blue), marginTop: 12, fontSize: 7, width: "100%", opacity: loading ? 0.5 : 1 }}
        >
          {loading ? "..." : "NEXT QUOTE >>"}
        </button>
      </div>
    </PixelBox>
  );
}
