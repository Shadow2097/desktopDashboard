import { useState, useEffect } from 'react';

export function useGithubData(githubToken, isDecrypted) {
  const [githubIssues, setGithubIssues] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isDecrypted) return;

    setError(null);
    setLoading(!!githubToken);

    let isSubscribed = true;
    let intervalId = null;

    const fetchGithub = async () => {
      if (!githubToken) {
        if (isSubscribed) {
          setGithubIssues(null);
          setError('missing_token');
          setLoading(false);
        }
        return;
      }

      try {
        const res = await fetch('https://api.github.com/issues?filter=all&state=open&per_page=5', {
          headers: {
            Authorization: `Bearer ${githubToken}`,
            Accept: 'application/vnd.github.v3+json'
          }
        });

        if (!isSubscribed) return;

        if (res.status === 401 || res.status === 403) {
          setError('unauthorized');
          setLoading(false);
          setGithubIssues([]);
          if (intervalId) {
            clearInterval(intervalId);
            intervalId = null;
          }
          return;
        }

        if (res.ok) {
          const data = await res.json();
          const items = data.map((issue) => ({
            title: issue.title,
            sender: issue.repository.full_name,
            type: 'github'
          }));
          setGithubIssues(items);
          setError(null);
        } else {
          console.error('GitHub fetch failed:', res.status);
          setError('failed');
          setGithubIssues([]);
        }
      } catch (err) {
        console.error('GitHub API error:', err);
        if (isSubscribed) {
          setError('error');
          setGithubIssues([]);
        }
      } finally {
        if (isSubscribed) {
          setLoading(false);
        }
      }
    };

    fetchGithub();

    if (githubToken) {
      intervalId = setInterval(fetchGithub, 5 * 60 * 1000); // 5 mins
    }

    return () => {
      isSubscribed = false;
      if (intervalId) {
        clearInterval(intervalId);
      }
    };
  }, [githubToken, isDecrypted]);

  return { githubIssues, error, loading };
}
