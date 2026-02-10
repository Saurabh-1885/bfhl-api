export default function handler(req, res) {
  if (req.method === "POST") {
    const { data } = req.body;

    // your logic here
    res.status(200).json({
      is_success: true,
      user_id: "saurabh_123",
      email: "your@email.com",
      roll_number: "YOUR_ROLL",
      numbers: [],
      alphabets: [],
      highest_lowercase_alphabet: []
    });
  } else {
    res.status(405).json({ message: "Method not allowed" });
  }
}
