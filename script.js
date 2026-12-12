// Taytum Carpenter - form validation and API fetch
// Each part checks that its elements exist first, so this file works on every page.

// ===== FORM VALIDATION (contact.html) =====
function setupContactForm() {
  const form = document.querySelector("#contact-form");
  if (!form) return;

  const fields = form.querySelectorAll("input, select, textarea");
  const status = document.querySelector("#form-status");
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  // Gets the label text for a field, like "Full Name"
  function getLabel(field) {
    return document.querySelector('label[for="' + field.id + '"]').textContent.trim();
  }

  // Returns an error message, or "" if the field is OK
  function getErrorMessage(field) {
    const value = field.value.trim();

    // Requirement 2: empty field check
    if (field.required && value === "") {
      if (field.tagName === "SELECT") return "Please choose a topic.";
      return getLabel(field) + " is required.";
    }

    // Requirement 3: format checks
    if (field.type === "email" && !emailPattern.test(value)) {
      return "Please enter a valid email that includes @, like name@example.com.";
    }
    if (field.type === "tel" && value.replace(/\D/g, "").length !== 10) {
      return "Please enter a 10-digit phone number, like 555-123-4567.";
    }

    return "";
  }

  // Shows the message under the field and turns the border red
  function showError(field, message) {
    document.querySelector("#" + field.id + "-error").textContent = message;
    field.setAttribute("aria-invalid", "true");
  }

  // Removes the message and the red border
  function clearError(field) {
    document.querySelector("#" + field.id + "-error").textContent = "";
    field.removeAttribute("aria-invalid");
  }

  // Requirement 2: stop the normal submit and check every field
  form.addEventListener("submit", function (event) {
    event.preventDefault();

    let errorCount = 0;
    let firstErrorField = null;

    fields.forEach(function (field) {
      const message = getErrorMessage(field);
      if (message !== "") {
        showError(field, message);
        errorCount++;
        if (firstErrorField === null) firstErrorField = field;
      } else {
        clearError(field);
      }
    });

    if (errorCount > 0) {
      status.textContent = errorCount === 1
        ? "Please fix the 1 field marked in red."
        : "Please fix the " + errorCount + " fields marked in red.";
      status.className = "form-status is-error";
      firstErrorField.focus(); // move the cursor to the first problem
      return;
    }

    // Everything is valid
    const name = document.querySelector("#full-name").value.trim();
    status.textContent = "Thanks, " + name + "! Your message was sent.";
    status.className = "form-status is-success";
    form.reset();
  });

  // Requirement 3: the error clears as soon as the user starts fixing the field
  fields.forEach(function (field) {
    const eventName = field.tagName === "SELECT" ? "change" : "input";

    field.addEventListener(eventName, function () {
      clearError(field);

      // When every error is fixed, clear the message at the bottom too
      if (form.querySelector('[aria-invalid="true"]') === null &&
          status.classList.contains("is-error")) {
        status.textContent = "";
        status.className = "form-status";
      }
    });
  });
}

// ===== BONUS: fetch() from the free Open Library API (contact.html) =====
function setupBookFinder() {
  const button = document.querySelector("#book-button");
  const topicSelect = document.querySelector("#book-topic");
  const result = document.querySelector("#book-result");
  if (!button || !topicSelect || !result) return;

  // Writes one line of text into the result box
  function addLine(text, className) {
    const line = document.createElement("p");
    line.textContent = text;
    if (className) line.className = className;
    result.appendChild(line);
  }

  button.addEventListener("click", function () {
    const topic = topicSelect.value;
    const url = "https://openlibrary.org/search.json?subject=" + encodeURIComponent(topic) +
      "&limit=20&fields=title,author_name,first_publish_year";

    result.innerHTML = "";
    addLine("Searching the library...");
    button.disabled = true;

    fetch(url)
      .then(function (response) {
        if (!response.ok) {
          throw new Error("The library answered with status " + response.status);
        }
        return response.json();
      })
      .then(function (data) {
        result.innerHTML = "";

        if (!data.docs || data.docs.length === 0) {
          addLine("No books found for that topic. Try another one!");
          return;
        }

        // Pick a random book from the results
        const book = data.docs[Math.floor(Math.random() * data.docs.length)];
        const author = book.author_name ? book.author_name[0] : "an unknown author";

        addLine(book.title, "book-title");
        addLine("by " + author);
        if (book.first_publish_year) {
          addLine("First published in " + book.first_publish_year);
        }
      })
      .catch(function (error) {
        result.innerHTML = "";
        addLine("Sorry, the library could not be reached right now. Please try again.", "is-error");
        console.error(error);
      })
      .finally(function () {
        button.disabled = false;
      });
  });
}

// Start everything (the script uses "defer", so the page is already loaded)
setupContactForm();
setupBookFinder();
