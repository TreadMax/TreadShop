const db = require("./db");

const email = process.argv[2];

if (!email) {
  console.log("Usage: node make-admin.js user@example.com");
  process.exit(1);
}

const result = db
  .prepare("UPDATE users SET role = 'admin' WHERE email = ?")
  .run(email.trim().toLowerCase());

console.log(
  result.changes === 1
    ? "Done: user is now admin."
    : "No user found with that email."
);