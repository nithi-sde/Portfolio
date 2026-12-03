import React from 'react';
import './Contact.css';
import { FaEnvelope, FaLinkedin, FaGithub } from 'react-icons/fa';

const Contact = () => {
  return (
    <section className="contact" id="contact" data-milestone="Still climbing" data-sub="Let's connect on the way up">
      <div className="contact-container">
        <div className="contact-text">
          <h2>Contact Me</h2>
          <p>Still climbing, and the best view is yet to come. Feel free to reach out through any of the platforms!</p>
        </div>
        <div className="contact-links">
  <p className="contact-cta">Get in touch</p>
  <div className="contact-links-icons">
    <a href="mailto:nithish.kumar.sde@gmail.com" aria-label="Email">
      <FaEnvelope size={28} />
    </a>
    <a href="https://www.linkedin.com/in/nithish-kumar-3b1b4222a" target="_blank" rel="noreferrer" aria-label="LinkedIn">
      <FaLinkedin size={28} />
    </a>
    <a href="https://github.com/nithi-sde" target="_blank" rel="noreferrer" aria-label="GitHub">
      <FaGithub size={28} />
    </a>
  </div>
</div>
      </div>
    </section>
  );
};

export default Contact;