const originalCards = Array.from(document.querySelectorAll(".feed-post"));
const cardTemplates = new Map(originalCards.map((card) => [
    new URL(card.querySelector("img").src).pathname, card.cloneNode(true),
]));

function showLikes(button, result) {
    button.dataset.liked = String(result.liked_by_me);
    button.setAttribute("aria-pressed", String(result.liked_by_me));
    button.textContent = result.liked_by_me ? "❤️ Liked" : "❤️ Like";
    const count = button.nextElementSibling;
    count.dataset.count = result.like_count;
    count.textContent = result.like_count + (result.like_count === 1 ? " like" : " likes");
}

function postCard(post) {
    const cover = localImage(post.image_url);
    const matchingCard = cardTemplates.get(cover);
    const card = (matchingCard || originalCards[0]).cloneNode(true);
    card.dataset.postId = post.id;

    const image = card.querySelector("img");
    if (cover) {
        image.src = cover;
        image.alt = post.title;
    } else {
        image.remove();
    }

    const author = card.querySelector("h3 a");
    author.textContent = "@" + post.author.username;
    author.href = "otherProfile.html?id=" + post.author.id;

    const [title, rating] = card.querySelectorAll("h2");
    title.textContent = post.title;
    rating.hidden = post.rating === null;
    rating.textContent = post.rating === null ? "" : "⭐ " + post.rating + "/10";

    const [album, review, actions] = card.querySelectorAll(":scope > div > p");
    if (!matchingCard) album.hidden = true;
    review.textContent = post.body;
    const [likeButton, commentButton] = actions.querySelectorAll("button");
    likeButton.disabled = false;
    commentButton.disabled = false;
    showLikes(likeButton, post);
    return card;
}

async function likePost(button) {
    const id = button.closest(".feed-post").dataset.postId;
    if (!id || button.disabled) return;
    button.disabled = true;
    try {
        const method = button.dataset.liked === "true" ? "DELETE" : "PUT";
        showLikes(button, await api("/posts/" + id + "/like", { method }));
    } catch (error) {
        reportError(error);
    } finally {
        button.disabled = false;
    }
}

// Displays a placeholder message because commenting is not implemented.
const commentPost = () => {
    alert("ERROR 404: Comments are not in your current plan. Send 500 to 09560635269 to access comments.");
};

function showFeedMessage(message) {
    const card = originalCards[0];
    card.querySelector("img").remove();
    const content = card.lastElementChild;
    const heading = content.querySelector("h2");
    heading.textContent = message;
    heading.setAttribute("role", "status");
    content.replaceChildren(heading);
    originalCards.slice(1).forEach((item) => item.remove());
}

async function loadFeed() {
    const { items } = await api("/posts");
    if (!items.length) {
        showFeedMessage("No posts yet.");
        return;
    }
    originalCards[0].before(...items.map(postCard));
    originalCards.forEach((card) => card.remove());
}

originalCards.forEach((card) => {
    card.querySelectorAll("button").forEach((button) => { button.disabled = true; });
});
if (requireSession()) {
    loadFeed().catch((error) => {
        if (error.message) showFeedMessage(error.message);
    });
}
