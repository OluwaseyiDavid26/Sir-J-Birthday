// import React, { useState, useEffect } from "react";
// import { createClient } from "@supabase/supabase-js";

// // Supabase configuration
// const SUPABASE_URL = "https://imajjjfyursekegfnmfc.supabase.co";
// const SUPABASE_ANON_KEY =
//   "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImltYWpqamZ5dXJzZWtlZ2ZubWZjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTY3MzI1OTQsImV4cCI6MjA3MjMwODU5NH0.5ym2IfyGIR3OXlt0Q6-db08bA63x4h9Sug0mKsBwfZs";

// const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// function App() {
//   const [showModal, setShowModal] = useState(true);
//   const [gifts, setGifts] = useState([]);
//   const [suggestions, setSuggestions] = useState([]);
//   const [message, setMessage] = useState(null);
//   const [suggestName, setSuggestName] = useState("");
//   const [suggestText, setSuggestText] = useState("");
//   const [loading, setLoading] = useState(true);
//   const [isSubmittingSuggestion, setIsSubmittingSuggestion] = useState(false);

//   useEffect(() => {
//     loadGifts();
//     loadSuggestions();
//     setupRealtimeSubscriptions();
//   }, []);

//   const showMessage = (text, type = "info") => {
//     setMessage({ text, type });
//     setTimeout(() => setMessage(null), 4000);
//   };

//   const loadGifts = async () => {
//     const { data, error } = await supabase
//       .from("gifts")
//       .select("*")
//       .order("id");
//     if (!error) setGifts(data || []);
//     setLoading(false);
//   };

//   const loadSuggestions = async () => {
//     const { data, error } = await supabase
//       .from("suggestions")
//       .select("*")
//       .order("created_at", { ascending: false });
//     if (!error) setSuggestions(data || []);
//   };

//   const reserveGift = async (giftId, name) => {
//     if (!name.trim()) {
//       showMessage("Please add your name", "warning");
//       return;
//     }

//     // Optimistic update
//     setGifts((prev) =>
//       prev.map((gift) =>
//         gift.id === giftId
//           ? {
//               ...gift,
//               reserved_by: name.trim(),
//               reserved_at: new Date().toISOString(),
//             }
//           : gift
//       )
//     );

//     const { data, error } = await supabase
//       .from("gifts")
//       .update({
//         reserved_by: name.trim(),
//         reserved_at: new Date().toISOString(),
//       })
//       .eq("id", giftId)
//       .is("reserved_by", null)
//       .select();

//     if (error) {
//       // Revert optimistic update
//       setGifts((prev) =>
//         prev.map((gift) =>
//           gift.id === giftId
//             ? { ...gift, reserved_by: null, reserved_at: null }
//             : gift
//         )
//       );
//       showMessage("Something went wrong. Try again!", "error");
//       return;
//     }

//     if (!data || data.length === 0) {
//       // Revert optimistic update
//       setGifts((prev) =>
//         prev.map((gift) =>
//           gift.id === giftId
//             ? { ...gift, reserved_by: null, reserved_at: null }
//             : gift
//         )
//       );
//       showMessage("Someone else just reserved this gift!", "error");
//       return;
//     }

//     showMessage(`You reserved "${data[0].title}"`, "success");
//   };

//   const submitSuggestion = async () => {
//     if (!suggestName.trim() || !suggestText.trim()) {
//       showMessage("Please fill in both fields", "warning");
//       return;
//     }

//     setIsSubmittingSuggestion(true);

//     // Optimistic update
//     const newSuggestion = {
//       id: Date.now(), // temporary ID
//       name: suggestName.trim(),
//       text: suggestText.trim(),
//       created_at: new Date().toISOString(),
//     };
//     setSuggestions((prev) => [newSuggestion, ...prev]);

//     const { error } = await supabase
//       .from("suggestions")
//       .insert([{ name: suggestName.trim(), text: suggestText.trim() }]);

//     if (error) {
//       // Revert optimistic update
//       setSuggestions((prev) => prev.filter((s) => s.id !== newSuggestion.id));
//       showMessage("Could not add your suggestion. Try again!", "error");
//       setIsSubmittingSuggestion(false);
//       return;
//     }

//     setSuggestName("");
//     setSuggestText("");
//     setIsSubmittingSuggestion(false);
//     showMessage("Thanks for your suggestion!", "success");
//   };

//   const setupRealtimeSubscriptions = () => {
//     // Gifts
//     const giftChannel = supabase
//       .channel("gift_changes")
//       .on(
//         "postgres_changes",
//         { event: "*", schema: "public", table: "gifts" },
//         (payload) => {
//           if (payload.eventType === "UPDATE") {
//             setGifts((prev) =>
//               prev.map((gift) =>
//                 gift.id === payload.new.id ? payload.new : gift
//               )
//             );
//           }
//         }
//       )
//       .subscribe();

//     // Suggestions
//     const suggestionChannel = supabase
//       .channel("suggestion_changes")
//       .on(
//         "postgres_changes",
//         { event: "INSERT", schema: "public", table: "suggestions" },
//         (payload) => {
//           setSuggestions((prev) => [payload.new, ...prev]);
//         }
//       )
//       .subscribe();

//     return () => {
//       supabase.removeChannel(giftChannel);
//       supabase.removeChannel(suggestionChannel);
//     };
//   };

//   const isCelebrant = () => {
//     showMessage("This is a surprise! Please close this page.", "warning");
//     setTimeout(() => {
//       window.location.href = "about:blank";
//     }, 3000);
//   };

//   const isGuest = () => {
//     setShowModal(false);
//     showMessage(
//       "Welcome! Thanks for helping with David's birthday.",
//       "success"
//     );
//   };

//   const messageColors = {
//     success: "bg-green-50 border-green-200 text-green-800",
//     warning: "bg-yellow-50 border-yellow-200 text-yellow-800",
//     error: "bg-red-50 border-red-200 text-red-800",
//     info: "bg-blue-50 border-blue-200 text-blue-800",
//   };

//   return (
//     <div className="font-sans bg-white min-h-screen text-gray-900 flex flex-col">
//       {/* Main content */}
//       <div className={`flex-1 ${showModal ? "blur-sm" : ""}`}>
//         {/* Header */}
//         <header className="text-center py-8 px-4 border-b border-gray-100">
//           <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-2 text-gray-900">
//             David's Birthday
//           </h1>
//           <p className="text-base sm:text-lg text-gray-600 max-w-lg mx-auto">
//             Pick a gift or share your ideas
//           </p>
//         </header>

//         <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
//           {loading ? (
//             <div className="text-center py-20">
//               <div className="text-lg text-gray-500">Loading...</div>
//             </div>
//           ) : (
//             <div className="grid lg:grid-cols-2 gap-8 lg:gap-12">
//               {/* Gift List */}
//               <section>
//                 <h2 className="text-xl sm:text-2xl font-semibold mb-6 text-gray-800">
//                   Gift List
//                 </h2>
//                 <div className="space-y-4">
//                   {gifts.length === 0 ? (
//                     <div className="border border-gray-200 rounded-lg p-8 text-center text-gray-500">
//                       No gifts yet
//                     </div>
//                   ) : (
//                     gifts.map((gift) => (
//                       <GiftItem
//                         key={gift.id}
//                         gift={gift}
//                         reserved={gift.reserved_by}
//                         onReserve={reserveGift}
//                       />
//                     ))
//                   )}
//                 </div>
//               </section>

//               {/* Suggestions */}
//               <section>
//                 <h2 className="text-xl sm:text-2xl font-semibold mb-6 text-gray-800">
//                   Suggestions
//                 </h2>
//                 <div className="border border-gray-200 rounded-lg p-6 mb-6">
//                   <div className="space-y-4">
//                     <input
//                       type="text"
//                       placeholder="Your name"
//                       value={suggestName}
//                       onChange={(e) => setSuggestName(e.target.value)}
//                       className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:border-gray-400 focus:outline-none transition-colors"
//                     />
//                     <textarea
//                       placeholder="Gift idea"
//                       rows="3"
//                       value={suggestText}
//                       onChange={(e) => setSuggestText(e.target.value)}
//                       className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:border-gray-400 focus:outline-none resize-none transition-colors"
//                     />
//                     <button
//                       onClick={submitSuggestion}
//                       disabled={isSubmittingSuggestion}
//                       className={`w-full py-3 px-4 bg-gray-900 hover:bg-gray-800 text-white rounded-lg font-medium transition-all duration-200 ${
//                         isSubmittingSuggestion
//                           ? "opacity-50 cursor-not-allowed"
//                           : ""
//                       }`}
//                     >
//                       {isSubmittingSuggestion ? "Adding..." : "Add Suggestion"}
//                     </button>
//                   </div>
//                 </div>

//                 {/* Suggestion List */}
//                 <div className="border border-gray-200 rounded-lg p-6">
//                   <h3 className="text-lg font-medium mb-4 text-gray-700">
//                     Recent Ideas
//                   </h3>
//                   {suggestions.length === 0 ? (
//                     <div className="text-gray-500 text-center py-6">
//                       No suggestions yet
//                     </div>
//                   ) : (
//                     <div className="space-y-3 max-h-80 overflow-y-auto">
//                       {suggestions.map((s) => (
//                         <div
//                           key={s.id}
//                           className="bg-gray-50 border border-gray-100 p-4 rounded-lg hover:bg-gray-100 transition-colors"
//                         >
//                           <div className="font-medium text-gray-900 mb-1">
//                             {s.name}
//                           </div>
//                           <div className="text-gray-700 text-sm leading-relaxed">
//                             {s.text}
//                           </div>
//                           <div className="text-xs text-gray-400 mt-2">
//                             {new Date(s.created_at).toLocaleDateString()}
//                           </div>
//                         </div>
//                       ))}
//                     </div>
//                   )}
//                 </div>
//               </section>
//             </div>
//           )}
//         </div>

//         <footer className="text-center py-6 px-4 border-t border-gray-100 mt-auto">
//           <p className="text-sm text-gray-500">Made for David's birthday 🎂</p>
//         </footer>
//       </div>

//       {/* Modal */}
//       {showModal && (
//         <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
//           <div className="bg-white rounded-lg shadow-xl max-w-sm w-full p-6 text-center">
//             <h2 className="text-xl font-semibold mb-4 text-gray-900">
//               Who's visiting?
//             </h2>
//             <p className="mb-6 text-gray-600 text-sm leading-relaxed">
//               If you're David, this is a surprise page. Friends are welcome to
//               join!
//             </p>
//             <div className="flex gap-3">
//               <button
//                 onClick={isCelebrant}
//                 className="flex-1 bg-red-500 hover:bg-red-600 text-white py-2 px-4 rounded-lg font-medium transition-colors"
//               >
//                 I'm David
//               </button>
//               <button
//                 onClick={isGuest}
//                 className="flex-1 bg-green-500 hover:bg-green-600 text-white py-2 px-4 rounded-lg font-medium transition-colors"
//               >
//                 I'm a Friend
//               </button>
//             </div>
//           </div>
//         </div>
//       )}

//       {/* Message banner */}
//       {message && (
//         <div
//           className={`fixed top-4 left-4 right-4 sm:left-1/2 sm:right-auto sm:transform sm:-translate-x-1/2 ${
//             messageColors[message.type]
//           } border p-4 rounded-lg shadow-lg z-40 max-w-md mx-auto sm:mx-0`}
//         >
//           <div className="flex items-center justify-between">
//             <span className="text-sm font-medium">{message.text}</span>
//             <button
//               onClick={() => setMessage(null)}
//               className="ml-4 text-lg hover:opacity-70 transition-opacity"
//             >
//               ×
//             </button>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }

// function GiftItem({ gift, reserved, onReserve }) {
//   const [reserveName, setReserveName] = useState("");
//   const [isReserving, setIsReserving] = useState(false);

//   const handleReserve = async () => {
//     setIsReserving(true);
//     await onReserve(gift.id, reserveName);
//     setReserveName("");
//     setIsReserving(false);
//   };

//   return (
//     <div
//       className={`border rounded-lg p-4 sm:p-6 transition-all duration-300 ${
//         reserved
//           ? "bg-green-50 border-green-200"
//           : "bg-white border-gray-200 hover:border-gray-300 hover:shadow-sm"
//       }`}
//     >
//       <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
//         <div className="flex-1">
//           <div
//             className={`text-lg font-medium ${
//               reserved ? "text-green-800" : "text-gray-900"
//             }`}
//           >
//             {gift.title}
//           </div>
//           {reserved && (
//             <div className="mt-2 text-sm text-green-600">
//               Reserved by {reserved}
//             </div>
//           )}
//         </div>

//         {!reserved && (
//           <div className="flex flex-col sm:flex-row gap-3 sm:items-center">
//             <input
//               type="text"
//               placeholder="Your name"
//               value={reserveName}
//               onChange={(e) => setReserveName(e.target.value)}
//               onKeyPress={(e) => e.key === "Enter" && handleReserve()}
//               className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:border-gray-400 focus:outline-none transition-colors w-full sm:w-auto"
//               disabled={isReserving}
//             />
//             <button
//               onClick={handleReserve}
//               disabled={isReserving}
//               className={`py-2 px-4 bg-gray-900 hover:bg-gray-800 text-white rounded-lg font-medium transition-colors text-sm whitespace-nowrap ${
//                 isReserving ? "opacity-50 cursor-not-allowed" : ""
//               }`}
//             >
//               {isReserving ? "Reserving..." : "Reserve"}
//             </button>
//           </div>
//         )}
//       </div>
//     </div>
//   );
// }

// export default App;
