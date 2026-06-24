(() => {
  let name = "";
  let price = 0;
  let originalPrice = 0;
  let imageUrl = "";

  // 1. Cố gắng lấy từ JSON-LD (Đáng tin cậy nhất)
  try {
    const scripts = document.querySelectorAll('script[type="application/ld+json"]');
    for (let script of scripts) {
      const data = JSON.parse(script.innerText);
      if (data["@type"] === "Product") {
        name = data.name || name;
        imageUrl = data.image || imageUrl;
        if (data.offers && data.offers.price) {
          price = parseInt(data.offers.price);
        }
      }
    }
  } catch (e) {
    console.error("DealWear: Cannot parse JSON-LD", e);
  }

  // 2. Fallback lấy từ Meta tags
  if (!name) {
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) name = ogTitle.content;
  }
  if (!imageUrl) {
    const ogImage = document.querySelector('meta[property="og:image"]');
    if (ogImage) imageUrl = ogImage.content;
  }

  // 3. Lấy giá từ DOM (Shopee VN format thường có ₫)
  if (!price) {
    const priceElements = Array.from(document.querySelectorAll('*')).filter(el => {
      return el.children.length === 0 && el.innerText && el.innerText.trim().startsWith('₫');
    });
    
    for (let el of priceElements) {
      // Ví dụ: ₫150.000 -> 150000
      let text = el.innerText.replace(/\./g, '').replace(/₫/g, '').replace(/ /g, '');
      let num = parseInt(text);
      if (!isNaN(num) && num > 1000) {
        price = num;
        break; // Lấy giá trị đầu tiên hợp lý
      }
    }
  }

  // Nếu là dạng khoảng giá (₫100.000 - ₫200.000), đôi khi thẻ cha chứa cả chuỗi
  if (!price) {
    let match = document.body.innerText.match(/₫([0-9\.]+)/);
    if (match && match[1]) {
      price = parseInt(match[1].replace(/\./g, ''));
    }
  }

  // 4. Fallback cuối cùng
  if (!name) name = document.title.replace(' | Shopee Việt Nam', '');
  if (!price) price = 100000; // Giá mặc định nếu mọi nỗ lực thất bại
  if (!originalPrice) originalPrice = price + Math.floor(price * 0.3); // Giả lập gốc cao hơn 30%

  return {
    name: name.trim(),
    price: price,
    originalPrice: originalPrice,
    discount: Math.round(((originalPrice - price) / originalPrice) * 100),
    imageUrl: imageUrl
  };
})();
