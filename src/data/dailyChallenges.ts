/**
 * One challenge is shown per calendar day, in this order, then the list repeats.
 * To add new content, append an entry: no other file needs to change.
 */
export interface DailyChallenge {
  topic: string;
  question: string;
  code?: string;
  options: string[];
  /** Index into `options`. */
  answer: number;
  explanation: string;
}

export const DAILY_CHALLENGES: DailyChallenge[] = [
  {
    topic: 'React.js',
    question: 'This counter should tick up every second. What does the user see?',
    code: `useEffect(() => {
  const id = setInterval(() => {
    setCount(count + 1);
  }, 1000);
  return () => clearInterval(id);
}, []);`,
    options: ['It counts up normally', 'It reaches 1 and stops', 'It crashes with an infinite loop'],
    answer: 1,
    explanation:
      'The callback keeps the count from the first render, so it sets 0 + 1 every time. Passing a function, setCount(c => c + 1), always works from the latest value.',
  },
  {
    topic: 'SQL',
    question: 'created_at is indexed, but this report is still slow. Why?',
    code: `SELECT COUNT(*)
FROM leads
WHERE YEAR(created_at) = 2026;`,
    options: [
      'YEAR() stops the index being used for a range lookup',
      'COUNT(*) always ignores indexes',
      'Date columns cannot be indexed',
    ],
    answer: 0,
    explanation:
      "The index stores dates, not years, so the database has to work out YEAR() for every row. Asking for created_at >= '2026-01-01' AND created_at < '2027-01-01' lets it jump straight to the range.",
  },
  {
    topic: 'PHP 8',
    question: 'What does PHP 8 print here?',
    code: `var_dump(0 == "abc");`,
    options: ['bool(true)', 'A TypeError', 'bool(false)'],
    answer: 2,
    explanation:
      'PHP 7 turned "abc" into 0 and said true. PHP 8 compares a number with a non-numeric string as strings, so it says false. It is a quiet change worth testing for when upgrading older code.',
  },
  {
    topic: 'Docker',
    question: 'Every small code change reinstalls all npm packages. Which fix helps most?',
    code: `FROM node:22-alpine
WORKDIR /app
COPY . .
RUN npm ci
CMD ["node", "server.js"]`,
    options: [
      'Use a bigger base image',
      'Copy package*.json and run npm ci before copying the code',
      'Move WORKDIR to the end',
    ],
    answer: 1,
    explanation:
      'Docker reuses a layer until something it depends on changes. With only the package files copied first, the install layer stays cached until the dependencies themselves change.',
  },
  {
    topic: 'Node.js',
    question: 'In a CommonJS script, what order do these print in?',
    code: `setTimeout(() => console.log('timeout'), 0);
Promise.resolve().then(() => console.log('promise'));
process.nextTick(() => console.log('tick'));
console.log('sync');`,
    options: [
      'sync, tick, promise, timeout',
      'sync, timeout, tick, promise',
      'timeout, promise, tick, sync',
    ],
    answer: 0,
    explanation:
      'Normal code finishes first. Node then empties the nextTick queue, then the promise queue, and only after that moves on to timers.',
  },
  {
    topic: 'Redis',
    question: 'A popular cache key expires and 500 requests hit the database at once. What is the best fix?',
    options: [
      'Remove the expiry from every key',
      'Add more database connections',
      'Let one request rebuild the value while the others wait or use the old one',
    ],
    answer: 2,
    explanation:
      'This is a cache stampede. A short lock, such as SET key value NX EX 10, lets a single request do the expensive work, so the database sees one query instead of 500.',
  },
  {
    topic: 'OAuth 2.0',
    question: 'In the login redirect, what is the state parameter for?',
    code: `/authorize?client_id=crm
  &response_type=code
  &redirect_uri=https://crm.example/callback
  &state=f3a9c1`,
    options: [
      'It carries the access token',
      'It proves the callback belongs to a login this browser started',
      'It tells the provider which language to use',
    ],
    answer: 1,
    explanation:
      "The app saves a random state before redirecting and checks it on return. Without that check, an attacker could trick someone into linking the attacker's account to their session.",
  },
  {
    topic: 'Python / FastAPI',
    question: 'One slow call to this endpoint freezes every other request. Why?',
    code: `@app.get("/summary")
async def summary():
    reply = requests.get(LLM_URL, timeout=30)
    return reply.json()`,
    options: [
      'requests blocks the event loop inside an async function',
      'FastAPI handles only one request at a time',
      'The timeout is too short',
    ],
    answer: 0,
    explanation:
      'An async endpoint shares one event loop, and requests.get holds it until the reply arrives. Awaiting an async client such as httpx frees the loop; so does declaring the endpoint with plain def.',
  },
  {
    topic: 'SQL',
    question: 'Some customers have no orders, yet this returns zero rows. What is the likely cause?',
    code: `SELECT name FROM customers
WHERE id NOT IN (
  SELECT customer_id FROM orders
);`,
    options: [
      'NOT IN needs an index to work',
      'The subquery must use DISTINCT',
      'orders.customer_id contains a NULL',
    ],
    answer: 2,
    explanation:
      'Comparing anything with NULL gives "unknown", so NOT IN can never be true once the list holds one. NOT EXISTS handles this case correctly.',
  },
  {
    topic: 'JWT',
    question: "A signed JWT holds the customer's PAN number in its payload. What is wrong?",
    options: [
      'Anyone holding the token can read it',
      'JWT payloads can only contain numbers',
      'Nothing, the signature encrypts it',
    ],
    answer: 0,
    explanation:
      'A signature shows that the token was not changed, but it does not hide anything. The payload is only base64url encoded, so keep an ID in the token and look up sensitive data on the server.',
  },
  {
    topic: 'PHP',
    question: 'What is in $a at the end?',
    code: `$a = [1, 2, 3];
foreach ($a as &$v) {}
foreach ($a as $v) {}`,
    options: ['[1, 2, 3]', '[1, 2, 2]', '[3, 3, 3]'],
    answer: 1,
    explanation:
      'After the first loop, $v still points at the last element, so the second loop keeps writing into it and leaves 2 there. Calling unset($v) after a by-reference loop avoids it.',
  },
  {
    topic: 'RAG',
    question: 'A support bot gives confident answers to questions its documents never cover. What should you fix first?',
    options: [
      'Raise the model temperature',
      'Send every document with each question',
      'Drop weak search matches and let the bot say it does not know',
    ],
    answer: 2,
    explanation:
      'Vector search always returns its nearest matches, even when none are relevant. A minimum similarity score, plus clear permission to say "I don\'t know", stops the model building answers on them.',
  },
  {
    topic: 'TypeScript',
    question: 'What does the compiler say about this function?',
    code: `function size(value: unknown) {
  return value.length;
}`,
    options: [
      'It compiles, just like any',
      'Error: check the type before using it',
      'It compiles and returns undefined',
    ],
    answer: 1,
    explanation:
      'Unlike any, unknown forces you to narrow the type first, for example with typeof value === "string". That makes it the safer choice for API responses and webhook bodies.',
  },
  {
    topic: 'CI/CD',
    question: 'A GitHub Actions deploy key works on main but is empty for a pull request from a fork. Why?',
    code: `on: pull_request
steps:
  - run: ./deploy.sh
    env:
      DEPLOY_KEY: \${{ secrets.DEPLOY_KEY }}`,
    options: [
      'GitHub does not pass secrets to workflows run from forks',
      'Secrets expire after one run',
      'env only works on the main branch',
    ],
    answer: 0,
    explanation:
      'Otherwise anyone could open a pull request that prints your secrets. Run tests on pull requests, and deploy only after merging to main.',
  },
];
