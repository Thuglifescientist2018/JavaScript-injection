var input = document.getElementById('userInput').value;
            // Vulnerable approach: using innerHTML (unsafe)
            document.getElementById('output').innerHTML = "You entered: <b>" + input + "</b>";

            // Safer approach: using createTextNode (commented)
            // var outputDiv = document.getElementById('output');
            // outputDiv.innerHTML = "You entered: <b></b>";
            // var bold = outputDiv.querySelector('b');
            // bold.appendChild(document.createTextNode(input));