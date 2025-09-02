import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://imajjjfyursekegfnmfc.supabase.co";
const supabaseAnonKey =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImltYWpqamZ5dXJzZWtlZ2ZubWZjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTY3MzI1OTQsImV4cCI6MjA3MjMwODU5NH0.5ym2IfyGIR3OXlt0Q6-db08bA63x4h9Sug0mKsBwfZs";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
