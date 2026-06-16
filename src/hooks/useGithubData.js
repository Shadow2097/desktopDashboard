import { useState, useEffect } from 'react';

export function useGithubData(githubToken, isDecrypted) {
  const [githubIssues, setGithubIssues] = useState(null);

  useEffect(() => {
    if (!isDecrypted) return;
    const fetchGithub = async () => {
      if (!githubToken) {
        setGithubIssues(null);
        return;
      }
      try {
        const res = await fetch('https://api.github.com/issues?filter=all&state=open&per_page=5', {
          headers: {
            Authorization: `Bearer ${githubToken}`,
            Accept: 'application/vnd.github.v3+json'
          }
        });
        if (res.ok) {
          const data = await res.json();
          const items = data.map((issue) => ({
            title: issue.title,
            sender: issue.repository.full_name,
            type: 'github'
          }));
          setGithubIssues(items);
        } else {
          console.error('GitHub fetch failed:', res.status);
          setGithubIssues([]);
        }
      } catch (err) {
        console.error('GitHub API error:', err);
        setGithubIssues([]);
      }
    };

    fetchGithub();
    const interval = setInterval(fetchGithub, 5 * 60 * 1000); // 5 mins
    return () => clearInterval(interval);
  }, [githubToken, isDecrypted]);

  return githubIssues;
}
