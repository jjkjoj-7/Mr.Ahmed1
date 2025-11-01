
// ====== Firebase Setup ======
// import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.4/firebase-app.js";
// import { getFirestore, collection, addDoc } from "https://www.gstatic.com/firebasejs/10.12.4/firebase-firestore.js";

// const firebaseConfig = {
//   apiKey: "AIzaSyC-CxVvanJhToBRrDU0t0t8RYsM1B-aDP8",
//   authDomain: "fish-market-9d53c.firebaseapp.com",
//   projectId: "fish-market-9d53c",
//   storageBucket: "fish-market-9d53c.appspot.com",
//   messagingSenderId: "483438888463",
//   appId: "1:483438888463:web:6ebc8ed8b5b1a8b477c57a",
//   measurementId: "G-LEDM2JG74N"
// };

// const app = initializeApp(firebaseConfig);
// const db = getFirestore(app);


  // Import the functions you need from the SDKs you need
  // import { initializeApp } from "https://www.gstatic.com/firebasejs/12.5.0/firebase-app.js";
  // import { getAnalytics } from "https://www.gstatic.com/firebasejs/12.5.0/firebase-analytics.js";
  // // TODO: Add SDKs for Firebase products that you want to use
  // https://firebase.google.com/docs/web/setup#available-libraries

  // Your web app's Firebase configuration
  // For Firebase JS SDK v7.20.0 and later, measurementId is optional
  // const firebaseConfig = {
  //   apiKey: "AIzaSyBAsCwp71BSCo1qnyRn6AlWtHMru4oYSzk",
  //   authDomain: "fish-market-fake.firebaseapp.com",
  //   projectId: "fish-market-fake",
  //   storageBucket: "fish-market-fake.firebasestorage.app",
  //   messagingSenderId: "564246621185",
  //   appId: "1:564246621185:web:f4d8bece656d4eb2a0a400",
  //   measurementId: "G-K38ZKY2J5W"
  // };


  // ====== Firebase Setup ======
  import { initializeApp } from "https://www.gstatic.com/firebasejs/12.5.0/firebase-app.js";
  import { getAnalytics } from "https://www.gstatic.com/firebasejs/12.5.0/firebase-analytics.js";
  import { getFirestore, collection, addDoc } from "https://www.gstatic.com/firebasejs/12.5.0/firebase-firestore.js";

  const firebaseConfig = {
    apiKey: "AIzaSyBAsCwp71BSCo1qnyRn6AlWtHMru4oYSzk",
    authDomain: "fish-market-fake.firebaseapp.com",
    projectId: "fish-market-fake",
    storageBucket: "fish-market-fake.firebasestorage.app",
    messagingSenderId: "564246621185",
    appId: "1:564246621185:web:f4d8bece656d4eb2a0a400",
    measurementId: "G-K38ZKY2J5W"
  };

  // Initialize Firebase
  const app = initializeApp(firebaseConfig);
  const analytics = getAnalytics(app);
  const db = getFirestore(app); // ✅ هنا الإضافة اللي ناقصاك

  // ====== باقي الكود بتاعك زي ما هو ======
  let order = [{ id: 0, name: "Table:1", price: 0, section: '', option: '', comment: '' }];
  let total = 0;
  let orderIdCounter = 0;






// ====== Add to Order ======
function addToOrder(itemLabel, btn) {
  let name = itemLabel, price = 0;
  const match = itemLabel.match(/(.*)\s-\sEGP\s*([\d.]+)/);
  if (match) { 
    name = match[1].trim(); 
    price = parseFloat(match[2]); 
  }

  const itemElem = btn.closest('.item');
  const textarea = itemElem ? itemElem.querySelector('textarea') : null;
  const comment = textarea ? textarea.value.trim() : '';

  let option = '';
  let sectionName = '';
  if (itemElem) {
    const section = itemElem.dataset.section;
    const index = itemElem.dataset.index;
    const optionName = `${section}_${index}_option`;
    const selected = itemElem.querySelector(`input[name="${optionName}"]:checked`);
    if (selected) option = selected.value;

    sectionName = section; // نحتفظ باسم القسم عند الإضافة
  }

  const id = ++orderIdCounter;
  order.push({ id, section: sectionName, name, price, option, comment });
  total += price;
  updateOrderList();
}

// ====== Update Order List ======
function updateOrderList() {
  const list = document.getElementById("order-list");
  if (!list) return;
  list.innerHTML = "";

  order.forEach(item => {
    const li = document.createElement("li");
    li.setAttribute('data-id', item.id);

    // نص كامل: القسم - الاسم - السعر - الخيار - الكومنت
    let text = `${item.section} - ${item.name}`;
    if(item.price > 0) text += ` - EGP ${item.price}`;
    if(item.option) text += ` | Option: ${item.option}`;
    if(item.comment) text += ` | Note: ${escapeHtml(item.comment)}`;

    if(item.id === 0){
      li.textContent = text; // أول عنصر بدون ×
    } else {
      li.innerHTML = `${text} <span class="remove-span" onclick="removeItem(${item.id})" style="color:red; cursor:pointer;">×</span>`;
    }

    list.appendChild(li);
  });

  if (document.getElementById("total"))
    document.getElementById("total").textContent = `Total: EGP ${total}`;
}

// ====== Popup ======
function openPopup() {
  if(order.length === 0){ alert("No items in order!"); return; }
  const popupList = document.getElementById("popup-order-list");
  if (!popupList) return;
  popupList.innerHTML = "";

  order.forEach(item => {
    const li = document.createElement("li");

    let text = `${item.section} - ${item.name}`;
    if(item.price > 0) text += ` - EGP ${item.price}`;
    if(item.option) text += ` | Option: ${item.option}`;
    if(item.comment) text += ` | Note: ${escapeHtml(item.comment)}`;

    li.textContent = text;
    popupList.appendChild(li);
  });

  document.getElementById("popup-total").textContent = `Total: EGP ${total}`;
  document.getElementById("popup").style.display = "flex";
}








// ====== Save to Firestore ======
let isSaving = false; // 🟢 متغير لمنع التكرار

async function okAndSave() {
  if (isSaving) return; // 🧱 لو المستخدم ضغط قبل ما يخلص الحفظ
  if (order.length === 0) {
    alert("No items in order!");
    return;
  }

  isSaving = true; // 🔒 نمنع الضغط المتكرر
  const okBtn = document.getElementById("okBtn");
  if (okBtn) okBtn.disabled = true; // تعطيل الزر مؤقتًا

  try {
    const docRef = await addDoc(collection(db, "orders"), {
      items: order,
      total: total,
      timestamp: new Date()
    });
    alert("✅ Order saved! ID: " + docRef.id);
    closePopup();

    // 🧹 بعد الحفظ ممكن تفرّغ الأوردر لو حبيت
    order = [{ id: 0, name: "Table:1", price: 0, section: '', option: '', comment: '' }];
    total = 0;
    orderIdCounter = 0;
    updateOrderList();
  } catch (e) {
    console.error("Error adding document: ", e);
    alert("❌ Error saving order!");
  } finally {
    isSaving = false; // 🔓 نسمح بالمحاولة الجديدة
    if (okBtn) okBtn.disabled = false; // تفعيل الزر مرة أخرى
  }
}


// ====== Export to Window (for HTML buttons) ======
window.showSection = showSection;
window.toggleMode = toggleMode;
window.toggleZoom = toggleZoom;
window.addToOrder = addToOrder;
window.removeItem = removeItem;
window.openPopup = openPopup;
window.closePopup = closePopup;
window.okAndSave = okAndSave;
