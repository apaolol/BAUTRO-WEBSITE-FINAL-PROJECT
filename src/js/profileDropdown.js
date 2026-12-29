function toggleProfileMenu(event) {
    event.stopPropagation();

    const dropdown = document.getElementById("profileDropdown");
    dropdown.classList.toggle("show");
}

document.addEventListener("click", function (event) {
    const profileMenu = document.querySelector(".profile-menu");
    const dropdown = document.getElementById("profileDropdown");

    if (profileMenu && dropdown && !profileMenu.contains(event.target)) {
        dropdown.classList.remove("show");
    }
});

document.querySelector('#profileDropdown a[href="../index.html"]')
    ?.addEventListener("click", () => sessionStorage.removeItem("bautrobook-token"));
