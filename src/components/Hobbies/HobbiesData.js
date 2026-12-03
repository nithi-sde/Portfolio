import { FaHeadphones, FaCompass, FaComments } from "react-icons/fa";
import { MdSportsCricket } from "react-icons/md";
import musicWalk from "../../assets/music-walk.jpg";
import snow from "../../assets/snow-explore.jpg";
import friends from "../../assets/friends.jpg";
import batting from "../../assets/dhoni.jpg";

export const hobbiesData = [
  {
    name: "Music & Walking",
    icon: <FaHeadphones />,
    image: musicWalk,
    imagePosition: "50% 60%",
    description: "Headphones on, no destination. A good playlist and a long walk clear my head faster than anything else. Most of my best ideas, and the answers to my stuck problems, show up somewhere between songs."
  },
  {
    name: "Exploring",
    icon: <FaCompass />,
    image: snow,
    imagePosition: "50% 30%",
    description: "I love exploring new places, cultures and technology. Right now that means multi-agent AI: building agents that split a job, hand work to each other and automate everyday tasks end to end, like the agents I build at Zoho that write and verify documentation."
  },
  {
    name: "Chit-chat with Friends",
    icon: <FaComments />,
    image: friends,
    imagePosition: "50% 65%",
    description: "Nothing recharges me like long conversations with friends: silly stories, big plans and honest advice. They remind me that the climb is better together."
  },
  {
    name: "Cricket",
    icon: <MdSportsCricket />,
    image: batting,
    imagePosition: "70% 85%",
    description: "Cricket isn't just a game to me, it's a mindset. Inspired by Dhoni, his words like ' TRUST THE PROCESS ' and ' I LIVE IN THE PRESENT WITH AN EYE IN FUTURE. ' constantly remind me to stay calm, focused, and resilient in every walk of life."
  }
];
