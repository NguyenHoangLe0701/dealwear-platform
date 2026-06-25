let extractedProduct = null;

if (typeof document !== 'undefined' && document.getElementById('btn-extract')) {
  document.getElementById('btn-extract').addEventListener('click', async () => {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    
    if (!tab.url.includes("shopee.vn")) {
      showError("Không phải trang Shopee!");
      return;
    }

    chrome.scripting.executeScript({
      target: { tabId: tab.id },
      files: ['content.js']
    }, (results) => {
      if (chrome.runtime.lastError || !results?.[0]?.result) {
        showError("Không thể cào dữ liệu từ trang này. Vui lòng vào trang chi tiết sản phẩm.");
        return;
      }

      extractedProduct = results[0].result;
      extractedProduct.affiliateLink = tab.url.split('?')[0]; // Lấy link sạch

      // Hiển thị preview
      document.getElementById('p-name').innerText = extractedProduct.name;
      document.getElementById('p-price').innerText = extractedProduct.price.toLocaleString('vi-VN') + "đ";
      document.getElementById('p-img').src = extractedProduct.imageUrl;
      
      document.getElementById('preview').style.display = 'block';
      document.getElementById('btn-save').style.display = 'block';
      document.getElementById('btn-extract').innerText = "Cào lại";
      document.getElementById('status').style.display = 'none';
      document.getElementById('error').style.display = 'none';
    });
  });

  document.getElementById('btn-save').addEventListener('click', async () => {
    if (!extractedProduct) return;
    
    const btnSave = document.getElementById('btn-save');
    btnSave.disabled = true;
    btnSave.innerText = "Đang lưu...";

    // Dữ liệu API yêu cầu là List
    const payload = [
      {
        name: extractedProduct.name,
        sku: "CRAWL_" + Math.floor(Math.random() * 1000000),
        price: extractedProduct.price,
        originalPrice: extractedProduct.originalPrice,
        discount: extractedProduct.discount,
        commission: 5, 
        category: "Thời Trang", 
        stock: 100, 
        imageUrl: extractedProduct.imageUrl,
        affiliateLink: extractedProduct.affiliateLink,
        status: "active"
      }
    ];

    try {
      const response = await fetch("http://localhost:8080/api/v1/affiliates/products/bulk-import-from-data", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        document.getElementById('status').style.display = 'block';
        document.getElementById('error').style.display = 'none';
        btnSave.style.display = 'none';
      } else {
        showError("Server lỗi: " + response.status);
      }
    } catch (err) {
      console.error("Lỗi kết nối API:", err);
      showError("Không kết nối được API. Nhớ bật backend!");
    } finally {
      btnSave.disabled = false;
      if (btnSave.style.display !== 'none') {
        btnSave.innerText = "2. Lưu lên DealWear";
      }
    }
  });
}

function showError(msg) {
  const errEl = document.getElementById('error');
  errEl.innerText = "❌ " + msg;
  errEl.style.display = 'block';
  document.getElementById('status').style.display = 'none';
}
