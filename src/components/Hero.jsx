import React, { useState, useEffect } from "react";

// Mock Supabase client for demo - replace with actual Supabase in your environment
const mockSupabase = {
  from: (table) => ({
    select: (columns) => ({
      order: (column, options) =>
        Promise.resolve({
          data:
            table === "gifts"
              ? [
                  {
                    id: 1,
                    title: "A favorite book",
                    reserved_by: null,
                    reserved_at: null,
                  },
                  {
                    id: 2,
                    title: "Wireless headphones",
                    reserved_by: null,
                    reserved_at: null,
                  },
                  {
                    id: 3,
                    title: "Coffee subscription",
                    reserved_by: null,
                    reserved_at: null,
                  },
                  {
                    id: 4,
                    title: "Video game",
                    reserved_by: null,
                    reserved_at: null,
                  },
                  {
                    id: 5,
                    title: "Nice jacket or hoodie",
                    reserved_by: null,
                    reserved_at: null,
                  },
                  {
                    id: 6,
                    title: "Bottle of wine",
                    reserved_by: null,
                    reserved_at: null,
                  },
                ]
              : [
                  {
                    id: 1,
                    name: "Sarah",
                    text: "Maybe a nice plant for his apartment?",
                    created_at: new Date(Date.now() - 86400000).toISOString(),
                  },
                  {
                    id: 2,
                    name: "Mike",
                    text: "He mentioned wanting to learn guitar!",
                    created_at: new Date(Date.now() - 43200000).toISOString(),
                  },
                ],
          error: null,
        }),
    }),
    update: (data) => ({
      eq: (column, value) => ({
        is: (column, value) => ({
          select: () =>
            Promise.resolve({
              data: [{ id: value, title: "Mock Gift", ...data }],
              error: null,
            }),
        }),
      }),
    }),
    insert: (data) => ({
      select: () =>
        Promise.resolve({
          data: [
            {
              id: Date.now(),
              ...data[0],
              created_at: new Date().toISOString(),
            },
          ],
          error: null,
        }),
    }),
  }),
  channel: (name) => ({
    on: () => ({ subscribe: () => {} }),
  }),
};

export default function BirthdayGiftList() {
  const [showModal, setShowModal] = useState(true);
  const [gifts, setGifts] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [message, setMessage] = useState(null);
  const [suggestName, setSuggestName] = useState("");
  const [suggestText, setSuggestText] = useState("");

  // Load data on component mount
  useEffect(() => {
    loadGifts();
    loadSuggestions();
    setupRealtimeSubscriptions();
  }, []);

  const showMessage = (text, type = "info") => {
    setMessage({ text, type });
    setTimeout(() => setMessage(null), 5000);
  };

  const loadGifts = async () => {
    try {
      const { data, error } = await mockSupabase
        .from("gifts")
        .select("*")
        .order("id");

      if (error) {
        showMessage("Error loading gifts. Please refresh the page.", "error");
        return;
      }

      setGifts(data || []);
    } catch (error) {
      showMessage(
        "Failed to load gifts. Please check your connection.",
        "error"
      );
    }
  };

  const loadSuggestions = async () => {
    try {
      const { data, error } = await mockSupabase
        .from("suggestions")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        showMessage("Error loading suggestions.", "error");
        return;
      }

      setSuggestions(data || []);
    } catch (error) {
      showMessage(
        "Failed to load suggestions. Please refresh the page.",
        "error"
      );
    }
  };

  const reserveGift = async (giftId) => {
    const nameInput = document.getElementById(`name-${giftId}`);
    const name = nameInput?.value.trim();

    if (!name) {
      showMessage("Please enter your name first!", "warning");
      nameInput?.focus();
      return;
    }

    try {
      const { data, error } = await mockSupabase
        .from("gifts")
        .update({
          reserved_by: name,
          reserved_at: new Date().toISOString(),
        })
        .eq("id", giftId)
        .is("reserved_by", null)
        .select();

      if (error) {
        showMessage("Error reserving gift. Please try again.", "error");
        return;
      }

      if (!data || data.length === 0) {
        showMessage(
          "Sorry, this gift was just reserved by someone else!",
          "error"
        );
        loadGifts();
        return;
      }

      showMessage(`Great! You've reserved "${data[0].title}"`, "success");
      loadGifts();
    } catch (error) {
      showMessage("Failed to reserve gift. Please try again.", "error");
    }
  };

  const unreserveGift = async (giftId) => {
    try {
      const { data, error } = await mockSupabase
        .from("gifts")
        .update({
          reserved_by: null,
          reserved_at: null,
        })
        .eq("id", giftId)
        .select();

      if (error) {
        showMessage("Error unreserving gift. Please try again.", "error");
        return;
      }

      showMessage("Gift unreserved successfully", "success");
      loadGifts();
    } catch (error) {
      showMessage("Failed to unreserve gift. Please try again.", "error");
    }
  };

  const submitSuggestion = async () => {
    if (!suggestName.trim() || !suggestText.trim()) {
      showMessage("Please fill in both your name and suggestion!", "warning");
      return;
    }

    try {
      const { data, error } = await mockSupabase
        .from("suggestions")
        .insert([
          {
            name: suggestName.trim(),
            text: suggestText.trim(),
          },
        ])
        .select();

      if (error) {
        showMessage("Error submitting suggestion. Please try again.", "error");
        return;
      }

      setSuggestName("");
      setSuggestText("");
      showMessage("Thanks for your suggestion!", "success");
      loadSuggestions();
    } catch (error) {
      showMessage("Failed to submit suggestion. Please try again.", "error");
    }
  };

  const setupRealtimeSubscriptions = () => {
    mockSupabase
      .channel("gift_changes")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "gifts" },
        () => {
          loadGifts();
        }
      )
      .subscribe();

    mockSupabase
      .channel("suggestion_changes")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "suggestions" },
        () => {
          loadSuggestions();
        }
      )
      .subscribe();
  };

  const handleKeyPress = (e, action) => {
    if (e.key === "Enter") {
      if (action === "suggestion") {
        submitSuggestion();
      } else if (action === "focusText") {
        document.getElementById("suggestText")?.focus();
      }
    }
  };

  const isCelebrant = () => {
    showMessage(
      "Surprise spoiled! This page is meant to be a secret from you!",
      "warning"
    );
    setTimeout(() => {
      window.location.href = "about:blank";
    }, 3000);
  };

  const isGuest = () => {
    setShowModal(false);
    showMessage(
      "Welcome! Thanks for helping make David's birthday special!",
      "success"
    );
  };

  const messageColors = {
    success: "bg-green-100 border-green-500 text-green-700",
    warning: "bg-yellow-100 border-yellow-500 text-yellow-700",
    error: "bg-red-100 border-red-500 text-red-700",
    info: "bg-blue-100 border-blue-500 text-blue-700",
  };

  return (
    <div className="font-mono bg-gradient-to-br from-slate-900 to-slate-800 min-h-screen text-white">
      {/* Blur overlay when modal is open */}
      <div
        className={`transition-all duration-300 ${showModal ? "blur-sm" : ""}`}
      >
        {/* Header */}
        <header className="text-center py-10 px-4">
          <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">
            DAVID.BIRTHDAY_GIFTS
          </h1>
          <p className="text-slate-400 text-lg">
            [FRIEND_ACCESS_ONLY] Select gifts and submit suggestions
          </p>
        </header>

        {/* Main Content */}
        <div className="max-w-7xl mx-auto px-4 pb-10">
          <div className="grid lg:grid-cols-2 gap-8">
            {/* Gift List */}
            <section className="space-y-4">
              <h2 className="text-2xl font-semibold mb-6 text-cyan-400">
                &gt; GIFT_LIST.data
              </h2>
              <div className="space-y-4">
                {gifts.length === 0 ? (
                  <div className="bg-slate-800 border border-slate-700 rounded-lg p-6 text-center text-slate-400">
                    Loading gifts...
                  </div>
                ) : (
                  gifts.map((gift) => {
                    const reserved = gift.reserved_by;
                    return (
                      <div
                        key={gift.id}
                        className={`bg-slate-800 border rounded-lg p-6 transition-all hover:bg-slate-750 ${
                          reserved ? "border-slate-600" : "border-cyan-500"
                        }`}
                      >
                        <div className="flex justify-between items-center gap-4">
                          <span
                            className={`text-lg font-medium ${
                              reserved ? "text-slate-400" : "text-white"
                            }`}
                          >
                            {gift.title}
                          </span>
                          <div className="flex gap-3 items-center">
                            {!reserved && (
                              <input
                                id={`name-${gift.id}`}
                                type="text"
                                placeholder="Your name"
                                className="border border-slate-600 bg-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:border-cyan-500 focus:outline-none transition-colors"
                              />
                            )}
                            {reserved ? (
                              <div className="flex gap-2">
                                <span className="text-sm text-slate-400">
                                  Reserved by {gift.reserved_by}
                                </span>
                                <button
                                  onClick={() => unreserveGift(gift.id)}
                                  className="px-3 py-1 bg-red-600 hover:bg-red-700 text-white text-sm rounded transition-colors"
                                >
                                  UNRESERVE
                                </button>
                              </div>
                            ) : (
                              <button
                                onClick={() => reserveGift(gift.id)}
                                className="px-4 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg font-medium transition-all transform hover:scale-105"
                              >
                                RESERVE
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </section>

            {/* Suggestions */}
            <section className="space-y-4">
              <h2 className="text-2xl font-semibold mb-6 text-purple-400">
                &gt; SUGGESTIONS.add()
              </h2>

              {/* Add Suggestion Form */}
              <div className="bg-slate-800 border border-slate-700 rounded-lg p-6 space-y-4">
                <input
                  id="suggestName"
                  type="text"
                  placeholder="Your name"
                  value={suggestName}
                  onChange={(e) => setSuggestName(e.target.value)}
                  onKeyPress={(e) => handleKeyPress(e, "focusText")}
                  className="border border-slate-600 bg-slate-700 w-full rounded-lg px-4 py-3 text-white focus:border-purple-500 focus:outline-none transition-colors"
                />
                <textarea
                  id="suggestText"
                  placeholder="Your gift suggestion"
                  rows="3"
                  value={suggestText}
                  onChange={(e) => setSuggestText(e.target.value)}
                  onKeyPress={(e) => handleKeyPress(e, "suggestion")}
                  className="border border-slate-600 bg-slate-700 w-full rounded-lg px-4 py-3 text-white focus:border-purple-500 focus:outline-none transition-colors resize-none"
                />
                <button
                  onClick={submitSuggestion}
                  className="bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-700 hover:to-cyan-700 text-white px-6 py-3 rounded-lg font-medium transition-all transform hover:scale-105 w-full"
                >
                  SUBMIT.suggestion()
                </button>
              </div>

              {/* Suggestions List */}
              <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
                <h3 className="text-lg font-semibold mb-4 text-slate-300">
                  Recent suggestions:
                </h3>
                {suggestions.length === 0 ? (
                  <div className="text-slate-500 italic text-center py-4">
                    // No suggestions yet. Be the first to add one!
                  </div>
                ) : (
                  <div className="space-y-3 max-h-96 overflow-y-auto">
                    {suggestions.map((s) => (
                      <div
                        key={s.id}
                        className="bg-slate-700 border border-slate-600 p-4 rounded-lg"
                      >
                        <div className="flex items-start gap-3">
                          <div className="text-purple-400 font-bold">&gt;</div>
                          <div className="flex-1">
                            <div className="font-medium text-cyan-400">
                              {s.name}
                            </div>
                            <div className="text-slate-300 mt-1">{s.text}</div>
                            <div className="text-xs text-slate-500 mt-2">
                              {new Date(s.created_at).toLocaleDateString()}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>
          </div>
        </div>

        {/* Footer */}
        <footer className="text-center py-8 text-slate-500">
          <p>// Made for David's special day</p>
        </footer>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50">
          <div className="bg-slate-800 border border-slate-600 p-8 rounded-2xl shadow-2xl max-w-md w-full mx-4 text-center">
            <div className="text-4xl mb-4 text-cyan-400">[?]</div>
            <h2 className="text-2xl font-semibold mb-4 text-white">
              ACCESS_CHECK.verify()
            </h2>
            <p className="mb-6 text-slate-400">
              Are you the celebrant?
              <br />
              <span className="text-sm">This page is for friends only.</span>
            </p>
            <div className="flex gap-4 justify-center">
              <button
                onClick={isCelebrant}
                className="bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
              >
                TRUE
              </button>
              <button
                onClick={isGuest}
                className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
              >
                FALSE
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Message Banner */}
      {message && (
        <div
          className={`fixed top-4 left-1/2 transform -translate-x-1/2 ${
            messageColors[message.type]
          } border-l-4 p-4 rounded-lg shadow-lg z-40 max-w-md mx-4 font-mono`}
        >
          <div className="flex items-center">
            <span>{message.text}</span>
            <button
              onClick={() => setMessage(null)}
              className="ml-4 text-xl hover:opacity-70"
            >
              ×
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
