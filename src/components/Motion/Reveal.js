import React from 'react';
import { motion } from 'framer-motion';

// Fades + slides children in when they scroll into view.
const Reveal = ({ children, delay = 0, y = 40, x = 0, className, as = 'div', ...rest }) => {
  const Tag = motion[as];
  return (
    <Tag
      className={className}
      {...rest}
      initial={{ opacity: 0, y, x }}
      whileInView={{ opacity: 1, y: 0, x: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </Tag>
  );
};

export default Reveal;
