$(document).ready(function (){
    console.log("Ajax is ready");

    let mediaRecorder, audioChunks = [], currentAudio = null;
    function playAudio(url) {
        if (!url) return;
        $("#speakerIcon").show().text("🔊");
        if (currentAudio) currentAudio.pause();
        currentAudio = new Audio(url + "?t=" + new Date().getTime());
        currentAudio.play().catch(e => console.error("Playback failed:", e)); 
    }

    function callAI(formData) {
        $("#ai-loading").show();
        $("#acknowledge").text("AI is processing...").show();
        $.ajax({
            url: "/task/get-ai-desc/",
            method: "POST",
            data: formData,
            processData: false, contentType: false,
            success: function (res) {
                $("#ai-loading").hide();
                $("#task_name").val(res.user_text || $("#task_name").val());
                $("#task_description").val(res.description);
                if (res.audio_url) {
                    playAudio(res.audio_url);
                    $("#speakerIcon").show();
                } else {
                    $("#acknowledge").text("AI responded, but no audio available.").css("color", "orange").show();
                    $("#speakerIcon").hide();
                }
            },
            error: function(xhr) {
                $("#ai-loading").hide();
                $("#acknowledge").text("AI failed to respond").css("color", "red").show();
            }
        });
    }

    $(document).on('click', '#micBtn', function () {
        if (!mediaRecorder|| mediaRecorder.state === "inactive") {
            navigator.mediaDevices.getUserMedia({ audio: true }).then(stream => {
                mediaRecorder = new MediaRecorder(stream);
                mediaRecorder.start();
                audioChunks = [];
                mediaRecorder.ondataavailable = e => audioChunks.push(e.data);
                mediaRecorder.onstop = () => {
                    let fd = new FormData(); // Fixed: should be FormData (capital F)
                    fd.append('audio_blob', new Blob(audioChunks, { type: 'audio/wav' }));
                    fd.append('csrfmiddlewaretoken', $("[name=csrfmiddlewaretoken]").val());
                    callAI(fd);
                };
            });
            $(this).text("🛑 Stop").addClass("btn-danger");
        } else {
            mediaRecorder.stop();
            $(this).html("🎤 Mic").removeClass("btn-danger").addClass("btn-dark");
        }
    });

    $(document).on('click', '#aiBtn', function () {
        let fd = new FormData();
        fd.append('task_name', $("#task_name").val());
        fd.append('csrfmiddlewaretoken', $("[name=csrfmiddlewaretoken]").val());
        callAI(fd);
    });

    $(document).on('click', '#speakerIcon', function () {
        if (!currentAudio) return;
        currentAudio.paused ? currentAudio.play() : currentAudio.pause();
        $(this).text(currentAudio.paused ? "🔇" : "🔊");
    });

    // let mediaRecorder;
    // let audioChunks = [];
    // let currentAudio = null;  // To track and stop AI speach

    // // --- 1. THE MASTER AUDIO FUNCTION ---
    // // This ensures the audio is played in the BROWSER
    // function playAIVoice(audioUrl) {
    //     if (!audioUrl) {
    //         console.error("No audio URL received from server.");
    //         return;
    //     }

    //     $("#speakerIcon").show().text("🔊");

    //     // Stop any currently playing audio to avoid overlapping voices
    //     if (currentAudio) {
    //         currentAudio.pause();
    //         currentAudio.currentTime = 0;
    //     }

    //     // Initialize the browser's audio player with a cache-buster
    //     currentAudio = new Audio(audioUrl + "?t=" + new Date().getTime());

    //     // Use a Promise to handle browser autoplay restrictions
    //     let playPromise = currentAudio.play();

    //     if (playPromise !== undefined) {
    //         playPromise.then(() => {
    //             $("#acknowledge").text("AI is speaking...").css("color", "green").show();
    //         }).catch(error => {
    //             console.warn("Playback blocked by browser. User must click the speaker icon.");
    //             $("#acknowledge").text("Click 🔊 to hear audio").css("color", "orange").show();
    //         });
    //     }
    // }

    // // --- 2. THE UNIFIED AI CALLER ---
    // function callAI(formData) {
    //     $("#ai-loading").show();
    //     $("#acknowledge").text("Processing...").css("color", "blue").show();

    //     $.ajax({
    //         url: "/task/get-ai-desc/",
    //         method: "POST",
    //         data: formData,
    //         processData: false,
    //         contentType: false,
    //         success: function (res) {
    //             $("#ai-loading").hide();
    //             // Update text fields
    //             $("#task_name").val(res.task_name || res.user_text || $("#task_name").val());
    //             $("#task_description").val(res.description);
                
    //             // Trigger browser audio playback
    //             playAIVoice(res.audio_url);
    //         },
    //         error: function (xhr) {
    //             $("#ai-loading").hide();
    //             alert("Error: " + xhr.statusText);
    //         }
    //     });
    // }

    // // --- 3. BUTTON HANDLERS ---

    // // Mic Button
    // $(document).on('click', '#micBtn', function () {
    //     if (!mediaRecorder || mediaRecorder.state === "inactive") {
    //         navigator.mediaDevices.getUserMedia({ audio: true }).then(stream => {
    //             mediaRecorder = new MediaRecorder(stream);
    //             mediaRecorder.start();
    //             audioChunks = [];
    //             $("#acknowledge").text("Listening...").css("color", "red").show();
                
    //             mediaRecorder.ondataavailable = e => audioChunks.push(e.data);
    //             mediaRecorder.onstop = () => {
    //                 let fd = new FormData();
    //                 fd.append('audio_blob', new Blob(audioChunks, { type: 'audio/wav' }));
    //                 fd.append('csrfmiddlewaretoken', $("[name=csrfmiddlewaretoken]").val());
    //                 callAI(fd);
    //             };
    //         });
    //         $(this).text("🛑 Stop").addClass("btn-danger");
    //     } else {
    //         mediaRecorder.stop();
    //         $(this).html("🎤 Mic").removeClass("btn-danger").addClass("btn-dark");
    //     }
    // });

    // // Ask AI Button
    // $(document).on('click', '#aiBtn', function (e) {
    //     e.preventDefault();
    //     let name = $("#task_name").val();
    //     if (!name) return alert("Enter a task name!");
        
    //     let fd = new FormData();
    //     fd.append('task_name', name);
    //     fd.append('csrfmiddlewaretoken', $("[name=csrfmiddlewaretoken]").val());
    //     callAI(fd);
    // });

    // // Speaker Icon (Manual Play/Stop)
    // $(document).on('click', '#speakerIcon', function () {
    //     if (!currentAudio) return;
    //     if (!currentAudio.paused) {
    //         currentAudio.pause();
    //         $(this).text("🔇");
    //     } else {
    //         currentAudio.play();
    //         $(this).text("🔊");
    //     }
    // });



//     //  ----1. The Shared Audio Function ----
//     function handleAudioPlayback(audioUrl) {
//         if (audioUrl) {
//             $("#speakerIcon").show().text("🔊");  // Show speaker Icon when audio is available

//             if (currentAudio) {
//                 currentAudio.pause();  // Stop any currently playing audio
//                 currentAudio.currentTime = 0;
//             }

//             //  Create New Audio object with cache-buster timestamp
//             currentAudio = new Audio(audioUrl + "?t=" + new Date().getTime());
//             currentAudio.play().catch(e => console.error("Playback failed:", e));

//             $("#acknowledge").text("AI is speaking...").css("color", "green").show();
//         }
//     }

//     // ----2. Voice Recording & AI Generation ---
//     $(document).on('click', '#micBtn', function() {
//         if (!mediaRecorder || mediaRecorder.state === "inactive") {
//             navigator.mediaDevices.getUserMedia({ audio: true }).then(stream => {
//                 mediaRecorder = new MediaRecorder(stream);
//                 mediaRecorder.start();
//                 audioChunks = [];
//                 $("#acknowledge").text("Recording...Speak now").css("color", "pink").show();

//                 mediaRecorder.ondataavailable = e => audioChunks.push(e.data);

//                 mediaRecorder.onstop = () => {
//                     const audioBlob = new Blob(audioChunks, { type: 'audio/wav' });
//                     const formData = new FormData();
//                     formData.append('audio_blob', audioBlob);
//                     formData.append('csrfmiddlewaretoken', $("input[name='csrfmiddlewaretoken']").val());

//                     $("#ai-loading").show();
//                     $("#acknowledge").text("Processing your voice with whisper...").css("color", "orange");

//                     $.ajax({
//                         url: "/task/get-ai-desc/",
//                         method: "POST",
//                         data: formData,
//                         processData: false,
//                         contentType: false,
//                         success: function(data) {
//                             $("#ai-loading").hide();
//                             $("#task_name").val(data.task_name || data.user_text);
//                             $("#task_description").val(data.description);

//                             // Handle the ElevenLabs Voice Playback
//                             if(data.audio_url) {
//                                 $("#speakerIcon").show().text("🔊");  //Show and reset icon
//                                 if (currentAudio) currentAudio.pause();  //Stop any previous audio

//                                 // Fix: Changed 'new data()' to 'new Date()'
//                                 currentAudio = new Audio(data.audio_url + "?t=" + new Date().getTime());
//                                 currentAudio.play();
                                
//                                 $("#acknowledge").text("AI has speaking...").css("color", "green");
//                             } else {
//                                 $("#acknowledge").text("AI has responded!").css("color", "green");
//                             } 
//                         },
//                         error: function () {
//                             $("#ai-loading").hide();
//                             $("#acknowledge").text("AI failed to respond").css("color", "red");
//                         }
//                     });
//                 }
//             });
//             $(this).text("🛑 Stop").addClass("btn-danger");
//         } else {
//             mediaRecorder.stop();
//             $(this).html("🎤 Mic").removeClass("btn-danger").addClass("btn-dark");
//         }
//     });

//     // --- 3. Speaker Icon Toggle (Stop/Play) ---
//     $(document).on('click', '#speakerIcon', function () {
//         if (currentAudio) {
//             if (!currentAudio.paused) {
//                 currentAudio.pause();
//                 $(this).text("🔇");  // Mute Icon
//                 $("#acknowledge").text("Audio Stopped").css("color", "grey");
//             } else {
//                 currentAudio.play();
//                 $(this).text("🔊");  // Play Icon 
//                 $("#acknowledge").text("AI is speaking...").css("color", "green");
//             }
//         }
//     });

// //    // --- Multilingual Mic Logic ---
// //     const taskInput = document.getElementById('task_name');

// //     // Use a more robust check for Speech Recognition
// //     const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    
// //     if (SpeechRecognition) {
// //         const recognition = new SpeechRecognition();
// //         // 'hi-IN' supports Hindi and many regional Indian accents effectively
// //         recognition.lang = 'en-US'; 
// //         recognition.interimResults = false;

// //         $(document).on('click', '#micBtn', function (e) {
// //             e.preventDefault();
// //             try {
// //                 recognition.start();
// //                 $("#acknowledge").text("Listening ...").css("color", "blue").show();
// //             } catch (err) {
// //                 console.log("Recognition already started or error:", err);
// //             }
// //         });

// //         recognition.onresult = (event) => {
// //             const transcript = event.results[0][0].transcript;
// //             taskInput.value = transcript;
// //             $("#acknowledge").text("Voice Captured!").css("color", "green").fadeOut(2000);
// //         };
// //     }

//     // --- 4. AI Suggestions Logic (Fixed URL) ---
//     $(document).on('click', '#aiBtn', function (e) {
//         e.preventDefault();
//         const taskName = $("#task_name").val();

//         if (!taskName) {
//             alert("Please provide a task name!");
//             return;
//         }

//         $("#ai-loading").show();
//         const formData = new FormData();
//         formData.append('task_name', taskName);  //Sending Text instead of audio_blob
//         formData.append('csrfmiddlewaretoken', $("input[name='csrfmiddlewaretoken']").val());

//         $.ajax({
//             // Use the URL defined in your urls.py
//             url: "/task/get-ai-desc/", 
//             method: "POST",
//             data: formData,
//             processData: false,
//             contentType: false,
//             success: function (data) {
//                 $("#ai-loading").hide();
//                 // Set the AI generated text into the description box
//                 $("#task_description").val(data.description);
//                 handleAudioPlayback(data.audio_url);  // Call shared audio function
//             },
//             error: function (xhr) {
//                 $("#ai-loading").hide();
//                 alert("AI Error: " + xhr.statusText);
//             }
//         });
//     });

    $("#btnRegister").click(function (event) {
        event.preventDefault();

        const task_id = $("#task_id").val();
        const task_name = $("#task_name").val();
        const task_description = $("#task_description").val();
        const csrfToken = $("input[name='csrfmiddlewaretoken']").val();

        console.log(`Task Name: ${task_name} Description: ${task_description}`);

        $.ajax({
            url: task_id ? `/task/edit/${task_id}/` : `/task/add/`,
            method: "POST",
            data: {
                task_id: task_id,
                task_name: task_name,
                task_description: task_description,
                csrfmiddlewaretoken: csrfToken
            },
            success: function (response) {
                // $("#task_id").val("");
                $("#task_name").val("");
                $("#task_description").val("");
                $("#btnRegister").text("Add");

                $("#acknowledge").text(response.message)
                    .css("color", "green")
                    .fadeIn().delay(3000).fadeOut();

                $("#taskList").html(response.tasks)
            },
            error: function (error) {
                const errorMsg = error.responseJSON?.message || "An error occur";
                $("#acknowledge").text(errorMsg)
                    .css("color", "red")
                    .fadeIn().delay(3000).fadeOut();
            }
        });
    });

    $(document).on('click', '.edit-btn', function(event){
        event.preventDefault();

        const task_id = $(this).data('id');
        const task_name = $(this).data('name');
        const task_description = $(this).data('description');
        
        console.log(`Task ID: ${task_id} Task Name: ${task_name} Description: ${task_description}`);

        $("#task_id").val(task_id);
        $("#task_name").val(task_name);
        $("#task_description").val(task_description);
        $("#btnRegister").text('Update');
    });

    $(document).on('click', '.delete-btn', function(event){
        event.preventDefault();

        const task_id = $(this).data('id');
        const csrfToken = $("input[name='csrfmiddlewaretoken']").val();

        if(!confirm("Are you sure to delete this task?"))
            return;

        $.ajax({
            url: `/task/delete/${task_id}/`,
            method: "POST",
            data: {
                csrfmiddlewaretoken: csrfToken
            },
            success: function (response) {
                $("#acknowledge").text(response.message)
                    .css("color", "green")
                    .fadeIn().delay(3000).fadeOut();

                $("#taskList").html(response.tasks)
            },
            error: function(error) {
                $("#acknowledge").text("Failed to delete the task")
                    .css("color", "red")
                    .fadeIn().delay(3000).fadeOut();
            }
        });
    });

    $(document).on('click', '.complete-btn', function (event){
        event.preventDefault();

        const task_id = $(this).data('id');
        const csrfToken = $("input[name='csrfmiddlewaretoken']").val();

        // Check if task has already completed. 
        if ($(this).hasClass('btn-success')) {
            alert("You have already completed this task.");
            return;
        }

        // When i will click first time.
        if(!confirm("You are going to mark as completed")) {
            return;
        }
            

        $.ajax({
            url: `/task/complete/${task_id}`,
            method: "POST",
            data: {
                csrfmiddlewaretoken: csrfToken
            },
            success: function (response) {
                $("#acknowledge").text(response.message)
                    .css("color", "green")
                    .fadeIn().delay(3000).fadeOut();

                $("#taskList").html(response.tasks)
            },
            error: function(error) {
                $("#acknowledge").text("An error occur!")
                    .css("color", "red")
                    .fadeIn().delay(3000).fadeOut();
            }
        });
    });
});