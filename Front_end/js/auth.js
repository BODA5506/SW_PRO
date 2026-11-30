
async function login(email, password) {

    try {

        const data = await apiRequest("/auth/login", {
            method: "POST",

            body: JSON.stringify({
                email,
                password
            })
        });

        // Save JWT Token
        localStorage.setItem("token", data.token);

        // Save user information
        localStorage.setItem(
            "user",
            JSON.stringify(data.user)
        );

        alert("Login successful!");

        window.location.href = "questionnaire.html";

    } catch (error) {

        alert(error.message);

    }
}


async function signup(name, email, password) {

    try {

        const data = await apiRequest("/auth/signup", {
            method: "POST",

            body: JSON.stringify({
                name,
                email,
                password
            })
        });

        localStorage.setItem("token", data.token);

        localStorage.setItem(
            "user",
            JSON.stringify(data.user)
        );

        alert("Account created successfully!");

        window.location.href = "questionnaire.html";

    } catch (error) {

        alert(error.message);

    }
}
