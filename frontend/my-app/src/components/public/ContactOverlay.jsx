import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import PropTypes from 'prop-types';
import './ContactOverlay.css';

const ContactOverlay = ({ isOpen, onClose }) => {
  const overlayRef = useRef(null);
  const contentRef = useRef(null);
  const backgroundRef = useRef(null);
  const [submitted, setSubmitted] = useState(false);

  if (isOpen && submitted) {
    setSubmitted(false);
  }

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      gsap.set(overlayRef.current, { display: 'block' });
      
      const tl = gsap.timeline();
      
      tl.fromTo(backgroundRef.current, 
        { y: '100%' }, 
        { y: '0%', duration: 1, ease: 'power4.inOut' }
      );

      // Entrance animation for the visual GIF - Slides from Left to Right
      tl.fromTo(".contact_visual",
        { x: -150, opacity: 0, scale: 0.8, rotation: -5 },
        { x: 0, opacity: 1, scale: 1, rotation: 0, duration: 1.2, ease: 'power4.out', force3D: true },
        0.3
      );
      
      tl.fromTo(contentRef.current, 
        { opacity: 0, y: 100 }, 
        { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out' },
        "-=0.7"
      );
      
      tl.fromTo(".contact_row", 
        { opacity: 0, y: 30 },
        { opacity: 1, y: 0, duration: 0.5, stagger: 0.08, ease: 'power2.out' },
        "-=0.4"
      );
    } else {
      document.body.style.overflow = '';
      if (overlayRef.current) {
        const tl = gsap.timeline({
          onComplete: () => {
            gsap.set(overlayRef.current, { display: 'none' });
          }
        });
        
        tl.to(contentRef.current, { opacity: 0, y: 50, duration: 0.5, ease: 'power3.in' });
        tl.to(backgroundRef.current, { 
          y: '100%', 
          duration: 0.8, 
          ease: 'power4.inOut'
        }, "-=0.3");
      }
    }
  }, [isOpen]);

  const handleSubmit = (e) => {
    e.preventDefault();
    gsap.to(".contact_form-block", { 
      opacity: 0, 
      y: -50, 
      duration: 0.6, 
      ease: 'power3.inOut',
      onComplete: () => {
        setSubmitted(true);
        gsap.fromTo(".contact_success", 
          { opacity: 0, y: 50 },
          { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out' }
        );
      }
    });
  };

  return (
    <section className="section_contact" ref={overlayRef}>
      <div className="contact_background" ref={backgroundRef}></div>
      
      <div className="contact_component" ref={contentRef}>
        {submitted ? (
          <div className="contact_success">
            <h1 className="heading-style-h2">
              CẢM<span className="success_visual"></span>ƠN!
            </h1>
            <div className="contact_success_mono_wrapper" style={{ marginTop: '4rem' }}>
              <button 
                id="closeForm2" 
                type="button" 
                className="link" 
                onClick={onClose}
                style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
              >
                <span className="link_first">TIẾP TỤC XEM TRANG</span>
                <span className="link_second">TIẾP TỤC XEM TRANG</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="contact_form-block">
            <form className="contact_form" onSubmit={handleSubmit}>
              {/* Header Row: Heading + Close Button */}
              <div className="contact_header_row">
                <h1 className="heading-style-h2">
                  HÃY CÙNG HỢP TÁC<br />
                  <img loading="lazy" 
                    src="https://cdn.prod.website-files.com/679cb9cacf00799ba4b4c985/6880ea71a83de4526044e7db_shared%20(14).gif" 
                    alt="Visual" 
                    className="contact_visual" 
                  /> NHÉ
                </h1>
                
                <button 
                  id="closeForm" 
                  type="button" 
                  className="link contact_close_link" 
                  onClick={onClose}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
                >
                  <span className="link_first">ĐÓNG</span>
                  <span className="link_second">ĐÓNG</span>
                </button>
              </div>

              <div className="contact_rows">
                {/* Row: Name */}
                <div className="contact_row">
                  <label htmlFor="name">TÊN</label>
                  <input 
                    className="contact_field" 
                    name="name" 
                    placeholder="NGUYỄN VĂN A" 
                    type="text" 
                    id="name" 
                    required 
                    autoComplete="off"
                  />
                </div>
                
                {/* Row: Email */}
                <div className="contact_row">
                  <label htmlFor="Email">EMAIL</label>
                  <input 
                    className="contact_field" 
                    name="Email" 
                    placeholder="EMAIL@EXAMPLE.COM" 
                    type="email" 
                    id="Email" 
                    required 
                    autoComplete="off"
                  />
                </div>

                {/* Row: Phone */}
                <div className="contact_row">
                  <label htmlFor="Phone">ĐIỆN THOẠI</label>
                  <input 
                    className="contact_field" 
                    name="Phone" 
                    placeholder="XX XX XX XX XX" 
                    type="tel" 
                    id="Phone" 
                    autoComplete="off"
                  />
                </div>

                {/* Row: Interests (Radios) */}
                <div className="contact_row">
                  <span className="contact_label_mock">MỐI QUAN TÂM</span>
                  <div className="contact_radio_wrapper">
                    <label className="contact_radio">
                      <input type="radio" name="Interest" id="Display" value="TRƯNG BÀY SẢN PHẨM" defaultChecked style={{ display: 'none' }} />
                      <div className="contact_radio_button"></div>
                      <span className="contact_radio_label" style={{ cursor: 'pointer' }}>TRƯNG BÀY SẢN PHẨM</span>
                    </label>
                    <label className="contact_radio">
                      <input type="radio" name="Interest" id="Post" value="ĐĂNG BÀI TRÊN WEB" style={{ display: 'none' }} />
                      <div className="contact_radio_button"></div>
                      <span className="contact_radio_label" style={{ cursor: 'pointer' }}>ĐĂNG BÀI TRÊN WEB</span>
                    </label>
                    <label className="contact_radio">
                      <input type="radio" name="Interest" id="All" value="HỢP TÁC TRỌN GÓI" style={{ display: 'none' }} />
                      <div className="contact_radio_button"></div>
                      <span className="contact_radio_label" style={{ cursor: 'pointer' }}>HỢP TÁC TRỌN GÓI</span>
                    </label>
                  </div>
                </div>

                {/* Row: Message */}
                <div className="contact_row">
                  <label htmlFor="Message">LỜI NHẮN</label>
                  <textarea 
                    required 
                    placeholder="CHO CHÚNG TÔI BIẾT CHI TIẾT VỀ Ý TƯỞNG HỢP TÁC, SẢN PHẨM CẦN TRƯNG BÀY, V.V." 
                    id="Message" 
                    name="Message" 
                    className="contact_area"
                  ></textarea>
                </div>

                <div className="contact_row" style={{ marginTop: '2rem' }}>
                  <button type="submit" className="link" style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>
                    <span className="link_first">GỬI YÊU CẦU</span>
                    <span className="link_second">GỬI YÊU CẦU</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        )}
      </div>
    </section>
  );
};

ContactOverlay.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
};

export default ContactOverlay;
