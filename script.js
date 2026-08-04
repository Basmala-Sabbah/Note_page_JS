const noteInput = document.getElementById("noteInput");
const addBtn = document.getElementById("addBtn");
const notesContainer = document.getElementById("notesContainer");
const searchInput = document.getElementById("searchInput");
const deleteAllBtn = document.getElementById("deleteAllBtn");
const notesCount = document.getElementById("notesCount");
const emptyState = document.getElementById("emptyState");


//كل Note ستكون Object داخل هذا الـ Array 
let notes = [];

// قراءة البيانات من LocalStorage
try {

    notes = JSON.parse(localStorage.getItem("notes")) || [];

} catch(error){

    localStorage.removeItem("notes");

    notes = [];

}

//حفظ البيانات في ال Local 
function saveNotes(){

    localStorage.setItem(
        "notes",
        JSON.stringify(notes)
    );

}


function showAlert(icon, title, text = ""){

    Swal.fire({

        icon: icon,

        title: title,

        text: text,

        timer: 1500,

        showConfirmButton:false,

        position:"top-end"

    });

}


function getDate(){

    //انشاء obj من التاريخ الحالي 
    const date = new Date();

    //ارجاع التاريخ بشكل مفهوم للمستخدم 
    return date.toLocaleString("en-US",{

        day:"2-digit",

        month:"short",

        year:"numeric",

        hour:"2-digit",

        minute:"2-digit"

    });

}



addBtn.addEventListener("click",()=>{
    const text = noteInput.value.trim();

    if(text === ""){
        showAlert(

            "warning",

            "Empty Note",

            "Please write something first."

        );
        return;

    }

    const note = {
        id: Date.now(),

        text:text,

        favorite:false,

        pinned:false,

        createdAt:getDate()
    };

    notes.push(note);
    saveNotes();
    // عرض الملاحظات على الشاشة 
    renderNotes();

    noteInput.value="";

    showAlert(

        "success",

        "Note Added",

        "Your note was created successfully."
    );

});



function renderNotes(data = notes){

    notesContainer.innerHTML="";

    //هون عملت نسخة تانية من المصفوفة 
    data = [...data].sort((a,b)=>{

        if(a.pinned !== b.pinned){

            return b.pinned - a.pinned;
        }
        if(a.favorite !== b.favorite){

            return b.favorite - a.favorite;

        }
        return b.id - a.id;

    });

    notesCount.textContent = data.length;

    if(data.length === 0){
        emptyState.classList.remove("hidden");
    }
    else{
        emptyState.classList.add("hidden");
    }

    data.forEach(note=>{
        const card = document.createElement("div");
        card.className = ` bg-white rounded-3xl p-5 shadow-md border border-purple-100 hover:shadow-xl transition duration-300 `;

        card.innerHTML = `

        <div class="flex justify-between items-center mb-4">
            <div class="flex gap-3">
                <button 
                class="favorite text-2xl"
                data-id="${note.id}">

                    ${note.favorite ? "⭐":"☆"}

                </button>
                <button 
                class="pin text-xl"
                data-id="${note.id}">

                    ${note.pinned ? "📌":"📍"}

                </button>

            </div>
            <div class="flex gap-4">
                <button 
                class="edit text-purple-600"
                data-id="${note.id}">

                    <i class="fa-solid fa-pen"></i>

                </button>

                <button 
                class="delete text-red-500"
                data-id="${note.id}">

                    <i class="fa-solid fa-trash"></i>

                </button>

            </div>


        </div>

        <p class="text-gray-700 whitespace-pre-wrap break-words">
            ${note.text}
        </p>

        <p class="text-sm text-gray-400 mt-5">
            ${note.createdAt}
        </p>

        `;
        notesContainer.appendChild(card);
    });

}
renderNotes();



notesContainer.addEventListener("click",(e)=>{


    const button = e.target.closest("button");

    if(!button) return;



    const id = Number(button.dataset.id);



    if(button.classList.contains("delete")){


        Swal.fire({

            title:"Delete Note?",

            text:"This action cannot be undone!",

            icon:"warning",

            showCancelButton:true,

            confirmButtonText:"Yes, Delete",

            cancelButtonText:"Cancel",

            confirmButtonColor:"#ef4444"

        }).then(result=>{

            if(result.isConfirmed){

                notes = notes.filter(
                    note=>note.id !== id
                );

                saveNotes();
                renderNotes();
                showAlert(

                    "success",

                    "Deleted",

                    "Note removed successfully."

                );
            }
        });
    }






    // Edit Note

    if(button.classList.contains("edit")){
        const note = notes.find(
            note=>note.id === id
        );

        const updated = prompt(
            "Edit your note:",
            note.text
        );

        if(updated && updated.trim() !== ""){

            note.text = updated;

            saveNotes();

            renderNotes();

            showAlert(

                "success",

                "Updated",

                "Note updated successfully."

            );
        }

    }



    // Favorite

    if(button.classList.contains("favorite")){

        const note = notes.find(
            note=>note.id === id
        );

        note.favorite = !note.favorite;

        saveNotes();

        renderNotes();

        showAlert(

            "success",

            note.favorite 
            ? "Added to Favorites ⭐"
            : "Removed from Favorites"
        );
    }

    // Pin

    if(button.classList.contains("pin")){

        const note = notes.find(
            note=>note.id === id
        );

        note.pinned = !note.pinned;
        saveNotes();
        renderNotes();
        showAlert(

            "success",

            note.pinned
            ? "Note Pinned 📌"
            : "Note Unpinned"
        );
    }
});




searchInput.addEventListener("input",()=>{

    const value = searchInput.value.toLowerCase();

    const filtered = notes.filter(note=>

        note.text
        .toLowerCase()
        .includes(value)

    );

    renderNotes(filtered);


});



deleteAllBtn.addEventListener("click",()=>{


    if(notes.length === 0){


        showAlert(

            "info",

            "No Notes",

            "There are no notes to delete."

        );

        return;
    }

    Swal.fire({

        title:"Delete All Notes?",

        text:"All notes will be removed!",

        icon:"warning",

        showCancelButton:true,

        confirmButtonText:"Delete All",

        cancelButtonText:"Cancel",

        confirmButtonColor:"#ef4444"


    }).then(result=>{


        if(result.isConfirmed){


            notes=[];


            saveNotes();


            renderNotes();



            showAlert(

                "success",

                "All Deleted",

                "All notes removed."

            );


        }


    });


});