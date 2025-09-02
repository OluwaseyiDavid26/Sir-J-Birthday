import React, { useState, useEffect } from "react";
import { supabase } from "./supabaseClient"; // 👈 make sure this file exists

function App() {
  const [showModal, setShowModal] = useState(true);
  const [gifts, setGifts] = useState([]);
  const [suggestions, setSuggestions] = useState([]); // ✅ no hardcoded values
  const [message, setMessage] = useState(null);
  const [suggestName, setSuggestName] = useState("");
  const [suggestText, setSuggestText] = useState("");
  const [loading, setLoading] = useState(true);
  const [isSubmittingSuggestion, setIsSubmittingSuggestion] = useState(false);

  // ✅ Fetch gifts from Supabase
  useEffect(() => {
    const fetchGifts = async () => {
      const { data, error } = await supabase
        .from("gifts")
        .select("*")
        .order("id", { ascending: true });

      if (error) {
        console.error("Error fetching gifts:", error.message);
      } else {
        setGifts(data);
      }
      setLoading(false);
    };

    fetchGifts();
  }, []);

  // ✅ Fetch suggestions from Supabase
  useEffect(() => {
    const fetchSuggestions = async () => {
      const { data, error } = await supabase
        .from("suggestions")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Error fetching suggestions:", error.message);
      } else {
        setSuggestions(data);
      }
    };

    fetchSuggestions();
  }, []);

  const showMessage = (text, type = "info") => {
    setMessage({ text, type });
    setTimeout(() => setMessage(null), 4000);
  };

  // ✅ Reserve gift and save to Supabase
  const reserveGift = async (giftId, name) => {
    if (!name.trim()) {
      showMessage("Please add your name", "warning");
      return;
    }

    const { data, error } = await supabase
      .from("gifts")
      .update({
        reserved_by: name.trim(),
        reserved_at: new Date().toISOString(),
      })
      .eq("id", giftId)
      .select();

    if (error) {
      console.error("Error reserving gift:", error.message);
      showMessage("Error reserving gift!", "error");
      return;
    }

    // update UI instantly
    setGifts((prev) =>
      prev.map((gift) =>
        gift.id === giftId
          ? {
              ...gift,
              reserved_by: name.trim(),
              reserved_at: new Date().toISOString(),
            }
          : gift
      )
    );

    showMessage(`You reserved "${data[0].title}"`, "success");
  };

  // ✅ Add suggestion to Supabase
  const submitSuggestion = async () => {
    if (!suggestName.trim() || !suggestText.trim()) {
      showMessage("Please fill in both fields", "warning");
      return;
    }

    setIsSubmittingSuggestion(true);

    const { data, error } = await supabase
      .from("suggestions")
      .insert({
        name: suggestName.trim(),
        text: suggestText.trim(),
      })
      .select();

    if (error) {
      console.error("Error adding suggestion:", error.message);
      showMessage("Error adding suggestion", "error");
    } else {
      setSuggestions((prev) => [data[0], ...prev]); // add new one instantly
      setSuggestName("");
      setSuggestText("");
      showMessage("Thanks for your suggestion!", "success");
    }

    setIsSubmittingSuggestion(false);
  };

  const isCelebrant = () => {
    showMessage("This is a surprise! Please close this page.", "warning");
    setTimeout(() => {
      window.location.href = "about:blank";
    }, 3000);
  };

  const isGuest = () => {
    setShowModal(false);
    showMessage(
      "Welcome! Thanks for helping with Johnson's birthday.",
      "success"
    );
  };

  const messageColors = {
    success: "bg-green-50 border-green-300 text-green-800",
    warning: "bg-amber-50 border-amber-300 text-amber-800",
    error: "bg-red-50 border-red-300 text-red-800",
    info: "bg-purple-50 border-purple-300 text-purple-800",
  };

  const availableGifts = gifts.filter((gift) => !gift.reserved_by);
  const reservedGifts = gifts.filter((gift) => gift.reserved_by);

  return (
    <div className="font-sans bg-gradient-to-br from-purple-50 via-white to-indigo-50 min-h-screen text-gray-900 flex flex-col">
      {/* Main content */}
      <div className={`flex-1 ${showModal ? "blur-sm" : ""}`}>
        {/* Header */}
        <header className="text-center py-12 px-4 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-purple-600 via-purple-700 to-indigo-600 opacity-10"></div>
          <div className="relative">
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold mb-4 bg-gradient-to-r from-purple-600 via-purple-700 to-indigo-600 bg-clip-text text-transparent">
              Johnson's Birthday
            </h1>
            <p className="text-lg sm:text-xl text-gray-600 max-w-lg mx-auto font-medium">
              Pick a gift or share your creative ideas
            </p>
          </div>
        </header>

        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {loading ? (
            <div className="text-center py-20">
              <div className="inline-flex items-center space-x-2">
                <div className="w-3 h-3 bg-purple-600 rounded-full animate-bounce"></div>
                <div
                  className="w-3 h-3 bg-indigo-600 rounded-full animate-bounce"
                  style={{ animationDelay: "0.1s" }}
                ></div>
                <div
                  className="w-3 h-3 bg-purple-600 rounded-full animate-bounce"
                  style={{ animationDelay: "0.2s" }}
                ></div>
              </div>
              <div className="text-lg text-gray-600 mt-4">
                Loading amazing gifts...
              </div>
            </div>
          ) : (
            <div className="space-y-16">
              {/* Gift List */}
              <section>
                <div className="text-center mb-10">
                  <h2 className="text-3xl font-bold mb-4 bg-gradient-to-r from-purple-600 to-indigo-600 bg-clip-text text-transparent">
                    Gift Ideas
                  </h2>
                  <div className="w-20 h-1 bg-gradient-to-r from-purple-600 to-indigo-600 mx-auto rounded-full"></div>
                </div>
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {gifts.length === 0 ? (
                    <div className="col-span-full border-2 border-dashed border-purple-200 rounded-xl p-12 text-center text-gray-500 bg-white/50 backdrop-blur-sm">
                      No gifts available yet
                    </div>
                  ) : (
                    <>
                      {availableGifts.map((gift) => (
                        <GiftItem
                          key={gift.id}
                          gift={gift}
                          reserved={gift.reserved_by}
                          onReserve={reserveGift}
                        />
                      ))}

                      {reservedGifts.map((gift) => (
                        <GiftItem
                          key={gift.id}
                          gift={gift}
                          reserved={gift.reserved_by}
                          onReserve={reserveGift}
                        />
                      ))}
                    </>
                  )}
                </div>
              </section>

              {/* Suggestions */}
              <section>
                <div className="text-center mb-10">
                  <h2 className="text-3xl font-bold mb-4 bg-gradient-to-r from-purple-600 to-indigo-600 bg-clip-text text-transparent">
                    Gift Suggestions
                  </h2>
                  <div className="w-20 h-1 bg-gradient-to-r from-purple-600 to-indigo-600 mx-auto rounded-full"></div>
                </div>

                <div className="max-w-2xl mx-auto">
                  <div className="bg-white/70 backdrop-blur-sm border border-purple-200 rounded-2xl p-8 mb-8 shadow-lg">
                    <div className="space-y-6">
                      <input
                        type="text"
                        placeholder="Your name"
                        value={suggestName}
                        onChange={(e) => setSuggestName(e.target.value)}
                        className="w-full px-6 py-4 border-2 border-purple-200 rounded-xl focus:border-purple-500 focus:outline-none transition-all duration-300 bg-white/80 placeholder-gray-500"
                      />
                      <textarea
                        placeholder="Share your amazing gift idea..."
                        rows="4"
                        value={suggestText}
                        onChange={(e) => setSuggestText(e.target.value)}
                        className="w-full px-6 py-4 border-2 border-purple-200 rounded-xl focus:border-purple-500 focus:outline-none resize-none transition-all duration-300 bg-white/80 placeholder-gray-500"
                      />
                      <button
                        onClick={submitSuggestion}
                        disabled={isSubmittingSuggestion}
                        className={`w-full py-4 px-6 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white rounded-xl font-bold text-lg transition-all duration-300 shadow-lg transform hover:scale-105 ${
                          isSubmittingSuggestion
                            ? "opacity-50 cursor-not-allowed transform-none"
                            : ""
                        }`}
                      >
                        {isSubmittingSuggestion
                          ? "Adding Magic..."
                          : "Add Suggestion"}
                      </button>
                    </div>
                  </div>

                  {/* Suggestion List */}
                  <div className="bg-white/70 backdrop-blur-sm border border-purple-200 rounded-2xl p-8 shadow-lg">
                    <h3 className="text-xl font-bold mb-6 text-gray-800">
                      Latest Ideas
                    </h3>
                    {suggestions.length === 0 ? (
                      <div className="text-gray-500 text-center py-8">
                        No suggestions yet - be the first!
                      </div>
                    ) : (
                      <div className="space-y-4 max-h-80 overflow-y-auto">
                        {suggestions.map((s) => (
                          <div
                            key={s.id}
                            className="bg-gradient-to-r from-purple-50 to-indigo-50 border border-purple-100 p-6 rounded-xl hover:shadow-md transition-all duration-300"
                          >
                            <div className="font-bold text-purple-800 mb-2">
                              {s.name}
                            </div>
                            <div className="text-gray-700 leading-relaxed mb-3">
                              {s.text}
                            </div>
                            <div className="text-sm text-purple-600 font-medium">
                              {new Date(s.created_at).toLocaleDateString()}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </section>
            </div>
          )}
        </div>

        <footer className="text-center py-8 px-4 border-t border-purple-200 bg-white/50 backdrop-blur-sm mt-16">
          <p className="text-gray-600 font-medium">
            Crafted with love for Johnson's special day
          </p>
        </footer>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-sm w-full p-8 text-center border border-purple-200">
            <div className="w-20 h-20 bg-gradient-to-r from-purple-600 to-indigo-600 rounded-full mx-auto mb-6 flex items-center justify-center">
              <div className="text-3xl font-bold text-white">?</div>
            </div>
            <h2 className="text-2xl font-bold mb-4 text-gray-900">
              Who's visiting?
            </h2>
            <p className="mb-8 text-gray-600 leading-relaxed">
              If you're Johnson, this is a surprise page. Friends are welcome to
              join the celebration!
            </p>
            <div className="flex gap-4">
              <button
                onClick={isCelebrant}
                className="flex-1 bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white py-3 px-4 rounded-xl font-bold transition-all duration-300 transform hover:scale-105"
              >
                I'm Johnson
              </button>
              <button
                onClick={isGuest}
                className="flex-1 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white py-3 px-4 rounded-xl font-bold transition-all duration-300 transform hover:scale-105"
              >
                I'm a Friend
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Message banner */}
      {message && (
        <div
          className={`fixed top-6 left-4 right-4 sm:left-1/2 sm:right-auto sm:transform sm:-translate-x-1/2 ${
            messageColors[message.type]
          } border-2 p-4 rounded-2xl shadow-xl z-40 max-w-md mx-auto sm:mx-0 backdrop-blur-sm`}
        >
          <div className="flex items-center justify-between">
            <span className="font-bold">{message.text}</span>
            <button
              onClick={() => setMessage(null)}
              className="ml-4 text-xl hover:opacity-70 transition-opacity font-bold"
            >
              ×
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function GiftItem({ gift, reserved, onReserve }) {
  const [reserveName, setReserveName] = useState("");
  const [isReserving, setIsReserving] = useState(false);

  const handleReserve = async () => {
    setIsReserving(true);
    await onReserve(gift.id, reserveName);
    setReserveName("");
    setIsReserving(false);
  };

  return (
    <div
      className={`relative border-2 rounded-2xl p-6 transition-all duration-300 transform hover:scale-105 shadow-lg backdrop-blur-sm overflow-hidden ${
        reserved
          ? "bg-gradient-to-br from-green-50 to-emerald-50 border-green-300"
          : "bg-white/80 border-purple-200 hover:border-purple-400 hover:shadow-xl"
      }`}
    >
      <div className="space-y-4">
        <div className="flex flex-col items-center text-center">
          <div
            className={`w-16 h-16 rounded-full mb-4 flex items-center justify-center ${
              reserved
                ? "bg-gradient-to-r from-green-500 to-emerald-600"
                : "bg-gradient-to-r from-purple-600 to-indigo-600"
            }`}
          >
            <div className="text-2xl font-bold text-white">
              {gift.title.charAt(0)}
            </div>
          </div>
          <div
            className={`text-xl font-bold mb-2 ${
              reserved ? "text-green-800" : "text-gray-900"
            }`}
          >
            {gift.title}
          </div>
          {reserved && (
            <div className="px-4 py-2 bg-green-200 rounded-full">
              <div className="text-sm font-bold text-green-800">
                Reserved by {reserved}
              </div>
            </div>
          )}
        </div>

        {!reserved && (
          <div className="pt-4 border-t-2 border-purple-100">
            <div className="flex flex-col sm:flex-row gap-3 w-full">
              <input
                type="text"
                placeholder="Your name"
                value={reserveName}
                onChange={(e) => setReserveName(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && handleReserve()}
                className="flex-1 border-2 border-purple-200 rounded-xl px-4 py-3 text-sm focus:border-purple-500 focus:outline-none transition-all duration-300 bg-white/90 w-full"
                disabled={isReserving}
              />
              <button
                onClick={handleReserve}
                disabled={isReserving}
                className={`w-full sm:w-auto px-6 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white rounded-xl font-bold transition-all duration-300 text-sm transform hover:scale-105 ${
                  isReserving
                    ? "opacity-50 cursor-not-allowed transform-none"
                    : ""
                }`}
              >
                {isReserving ? "Claiming..." : "Reserve"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
