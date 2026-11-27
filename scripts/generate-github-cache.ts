import 'dotenv/config';
import { Buffer } from 'node:buffer';
import { mkdir, rm, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  FEATURED_GITHUB_REPOSITORIES,
  GITHUB_USERNAME,
} from '../src/data/githubConfig';

const API_ORIGIN = 'https://api.github.com';
const MAX_TREE_ENTRIES = 5_000;
const GENERATED_AT = new Date().toISOString();
const PROJECT_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DATA_DIR = join(PROJECT_ROOT, 'public', 'data');
const REPOSITORIES_DIR = join(DATA_DIR, 'github-repositories');

interface GitHubRepository {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  homepage: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  open_issues_count: number;
  updated_at: string;
  pushed_at: string;
  default_branch: string;
  private: boolean;
  topics: string[];
}

interface GitHubReadme {
  content?: string;
  encoding?: string;
}

interface GitHubCommit {
  sha?: string;
  html_url?: string;
  commit?: {
    message?: string;
    author?: {
      date?: string;
      name?: string | null;
    } | null;
  };
}

interface GitHubGitCommit {
  tree?: {
    sha?: string;
  };
}

interface GitHubTree {
  truncated?: boolean;
  tree?: Array<{
    path: string;
    type: 'blob' | 'tree' | 'commit';
    size?: number;
  }>;
}

interface CachedCommit {
  sha: string;
  message: string;
  date: string;
  author: string;
  html_url: string;
}

interface RepositorySnapshot {
  generatedAt: string;
  defaultBranch: string;
  readme: string;
  languages: Record<string, number>;
  commits: CachedCommit[];
  tree: Array<{ path: string; type: 'blob' | 'tree' | 'commit'; size: number }>;
  treeTruncated: boolean;
}

const token = process.env.GITHUB_TOKEN;
if (!token) {
  throw new Error('GITHUB_TOKEN is required to generate the public GitHub cache.');
}

async function githubJson<T>(path: string, optional = false): Promise<T | null> {
  const response = await fetch(`${API_ORIGIN}${path}`, {
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${token}`,
      'X-GitHub-Api-Version': '2022-11-28',
    },
  });

  if (optional && (response.status === 404 || response.status === 409)) return null;
  if (!response.ok) {
    throw new Error(`GitHub API request failed with HTTP ${response.status}: ${path}`);
  }
  return (await response.json()) as T;
}

function toPublicRepository(repository: GitHubRepository): GitHubRepository {
  return {
    id: repository.id,
    name: repository.name,
    full_name: repository.full_name,
    description: repository.description,
    html_url: repository.html_url,
    homepage: repository.homepage,
    language: repository.language,
    stargazers_count: repository.stargazers_count,
    forks_count: repository.forks_count,
    open_issues_count: repository.open_issues_count,
    updated_at: repository.updated_at,
    pushed_at: repository.pushed_at,
    default_branch: repository.default_branch,
    private: false,
    topics: repository.topics || [],
  };
}

async function getRepositorySnapshot(
  repository: GitHubRepository
): Promise<RepositorySnapshot> {
  const encodedName = repository.full_name
    .split('/')
    .map((segment) => encodeURIComponent(segment))
    .join('/');
  const [readmeData, languagesData, commitsData] = await Promise.all([
    githubJson<GitHubReadme>(`/repos/${encodedName}/readme`, true),
    githubJson<Record<string, number>>(`/repos/${encodedName}/languages`, true),
    githubJson<GitHubCommit[]>(`/repos/${encodedName}/commits?per_page=6`, true),
  ]);

  const readme =
    readmeData?.encoding === 'base64' && readmeData.content
      ? Buffer.from(readmeData.content.replace(/\s/g, ''), 'base64').toString('utf8')
      : readmeData?.content || '';

  let tree: RepositorySnapshot['tree'] = [];
  let treeTruncated = false;
  const latestCommitSha = commitsData?.[0]?.sha;
  if (latestCommitSha) {
    const commit = await githubJson<GitHubGitCommit>(
      `/repos/${encodedName}/git/commits/${encodeURIComponent(latestCommitSha)}`,
      true
    );
    if (commit?.tree?.sha) {
      const treeData = await githubJson<GitHubTree>(
        `/repos/${encodedName}/git/trees/${encodeURIComponent(commit.tree.sha)}?recursive=1`,
        true
      );
      const entries = treeData?.tree || [];
      treeTruncated = Boolean(treeData?.truncated) || entries.length > MAX_TREE_ENTRIES;
      tree = entries.slice(0, MAX_TREE_ENTRIES).map((entry) => ({
        path: entry.path,
        type: entry.type,
        size: entry.size || 0,
      }));
    }
  }

  return {
    generatedAt: GENERATED_AT,
    defaultBranch: repository.default_branch || '',
    readme,
    languages: languagesData || {},
    commits: (commitsData || []).map((entry) => ({
      sha: (entry.sha || '').slice(0, 7),
      message: (entry.commit?.message || '').split('\n')[0],
      date: entry.commit?.author?.date || '',
      author: entry.commit?.author?.name || '',
      html_url: entry.html_url || '',
    })),
    tree,
    treeTruncated,
  };
}

async function mapWithConcurrency<T, R>(
  items: T[],
  concurrency: number,
  mapper: (item: T) => Promise<R>
): Promise<R[]> {
  const results = new Array<R>(items.length);
  let nextIndex = 0;
  const workers = Array.from(
    { length: Math.min(concurrency, items.length) },
    async () => {
      while (nextIndex < items.length) {
        const index = nextIndex++;
        results[index] = await mapper(items[index]);
      }
    }
  );
  await Promise.all(workers);
  return results;
}

const repositoriesResponse = await githubJson<GitHubRepository[]>(
  `/users/${encodeURIComponent(GITHUB_USERNAME)}/repos?type=owner&sort=updated&per_page=50`
);
const publicRepositories = (repositoriesResponse || [])
  .filter((repository) => !repository.private)
  .map(toPublicRepository);
const repositoriesByName = new Map(
  publicRepositories.map((repository) => [repository.full_name.toLowerCase(), repository])
);

for (const fullName of FEATURED_GITHUB_REPOSITORIES) {
  if (repositoriesByName.has(fullName.toLowerCase())) continue;
  const [owner, repo] = fullName.split('/');
  if (!owner || !repo) throw new Error(`Invalid featured repository name: ${fullName}`);
  const repository = await githubJson<GitHubRepository>(
    `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`,
    true
  );
  if (repository && !repository.private) {
    repositoriesByName.set(repository.full_name.toLowerCase(), repository);
  }
}

await mkdir(DATA_DIR, { recursive: true });
await rm(REPOSITORIES_DIR, { recursive: true, force: true });

const snapshots = await mapWithConcurrency(
  Array.from(repositoriesByName.values()),
  5,
  async (repository) => {
    const snapshot = await getRepositorySnapshot(repository);
    const [owner, repo] = repository.full_name.split('/');
    const outputPath = join(REPOSITORIES_DIR, owner, `${repo}.json`);
    await mkdir(dirname(outputPath), { recursive: true });
    await writeFile(
      outputPath,
      JSON.stringify({ generatedAt: GENERATED_AT, repository: snapshot })
    );
    return repository.full_name;
  }
);

await writeFile(
  join(DATA_DIR, 'github-repos.json'),
  JSON.stringify({
    generatedAt: GENERATED_AT,
    repos: publicRepositories,
  })
);

console.log(
  `Generated public GitHub snapshots for ${publicRepositories.length} repositories and ${snapshots.length} repository details.`
);
