
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const { urls } = await request.json();
    
    if (!urls || !Array.isArray(urls)) {
      return NextResponse.json({ error: 'Invalid input' }, { status: 400 });
    }

    const results = [];

    for (const url of urls) {
      if (!url) continue;
      
      // Extract username from URL
      let username = '';
      try {
        // Remove trailing slash if present
        const cleanUrl = url.trim().replace(/\/$/, '');
        
        if (cleanUrl.startsWith('http')) {
             const urlObj = new URL(cleanUrl);
             const pathParts = urlObj.pathname.split('/').filter(p => p);
             // Handle /u/username format
             if (pathParts[0] === 'u') {
               username = pathParts[1];
             } else {
               // Handle /username format
               username = pathParts[0];
             }
        } else {
            // Assume input is just username
            username = cleanUrl;
        }
      } catch (e) {
        username = url.trim();
      }

      if (!username) {
          results.push({ input: url, error: 'Could not parse username' });
          continue;
      }

      const query = `
        query getUserProfile($username: String!) {
          matchedUser(username: $username) {
            username
            submitStats: submitStatsGlobal {
              acSubmissionNum {
                difficulty
                count
                submissions
              }
            }
            profile {
              realName
              userAvatar
              ranking
            }
          }
        }
      `;

      try {
        const response = await fetch('https://leetcode.com/graphql', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
            'Referer': 'https://leetcode.com',
          },
          body: JSON.stringify({
            query,
            variables: { username },
          }),
        });

        if (!response.ok) {
            results.push({ username, error: `API Error: ${response.status}` });
            continue;
        }

        const data = await response.json();
        
        if (data.data && data.data.matchedUser) {
           results.push({ ...data.data.matchedUser, originalUrl: url });
        } else {
           results.push({ username, originalUrl: url, error: 'User not found' });
        }
      } catch (err) {
        results.push({ username, originalUrl: url, error: 'Failed to fetch' });
      }
    }

    return NextResponse.json({ data: results });

  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
