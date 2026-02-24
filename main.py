import requests
import json

def get_comments_in_markdown():
    # Ask for the URL
    url = input("Please enter the URL of the Reddit post: ")

    # Add .json to the URL
    url_json = url + '.json'

    # Send a GET request
    response = requests.get(url_json, headers = {'User-agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'})

    # Load the JSON data from the response
    data = json.loads(response.text)

    # Extract original post data
    post_data = data[0]['data']['children'][0]['data']
    post_title = post_data['title']
    post_author = post_data['author']
    post_score = post_data['score']
    post_url = post_data['url']
    post_selftext = post_data.get('selftext', '')
    post_subreddit = post_data['subreddit_name_prefixed']
    post_created = post_data['created_utc']

    # Build markdown for original post
    markdown_output = f"# {post_title}\n\n"
    markdown_output += f"**{post_subreddit}** | Posted by **u/{post_author}** | Score: {post_score}\n\n"

    # Include post body if it's a self/text post
    if post_selftext:
        markdown_output += f"{post_selftext}\n\n"
    # If it's a link post, include the link
    elif post_url and not post_url.startswith('https://www.reddit.com/r/'):
        markdown_output += f"Link: {post_url}\n\n"

    markdown_output += "---\n\n## Comments\n\n"

    # Get the list of comments
    comments = data[1]['data']['children']

    # Recursive function to handle nested comments
    def parse_comment(comment):
        nonlocal markdown_output
        if comment['kind'] == 't1':  # t1 signifies a comment
            author = comment['data']['author']
            body = comment['data']['body']

            # Convert to Markdown (here, we're just adding bold formatting to the author name)
            markdown_output += f"**{author}** : {body}\n\n"

            # Check for replies to the comment
            if 'replies' in comment['data'] and comment['data']['replies'] != '':
                for reply in comment['data']['replies']['data']['children']:
                    parse_comment(reply)

    # Loop through the comments
    for comment in comments:
        parse_comment(comment)

    # Replace any characters in the title that are not allowed in filenames
    filename = "".join(c for c in post_title if c.isalnum() or c in (' ',)).rstrip() + '.md'

    # Write the output to a Markdown file
    with open(filename, 'w') as f:
        f.write(markdown_output)

# Run the function
get_comments_in_markdown()
