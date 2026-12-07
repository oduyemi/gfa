
export type Testimonial = {
    id: number;
    quote: string;
    name: string;
    role: string;
    organisation: string;
    service: string;
    clientProblem: string;
    solution: string;
    permissionToPublish: boolean;
  };
  
  export const testimonials: Testimonial[] = [
    {
      id: 1,
      quote:
        "Smooth transition now balance is restored to my operations, can finally run the business on easy mode again during peak periods, thank you son dont lose my number",
      name: "Wayne G",
      role: "Soldering Technician",
      organisation:
        "WG IT Services (Repair Services for Cars and Consoles)",
      service: "Managed Virtual Assistance",
      clientProblem:
        "Managing customer enquiries and requests was taking valuable time away from the client's technical work. Responding to individual enquiries, gathering information and sourcing parts created frequent interruptions, making it difficult to maintain focus and keep repair work moving efficiently.",
      solution:
        "GFA provided administrative and research support by managing incoming enquiries, recording and compiling relevant customer information, and simplifying requests into organised, actionable summaries. The service also included researching and sourcing replacement parts across multiple websites, using the client's specified requirements and preferred suppliers as a guide.",
      permissionToPublish: true,
    },
    {
      id: 2,
      quote:
        "It's one of those services where you go in expecting one thing and end up getting so much more. The support, guidance and attention to detail really made a difference and you can tell they genuinely care about helping businesses grow. Definitely worth every penny and I wouldn't hesitate to recommend GFA to anyone looking for a team that goes above and beyond. Their service has been amazing from start to finish, not only did they deliver on what I initially needed, but they also helped me with things I didn't even realise I needed help with. I genuinely love GFA!",
      name: "Sandy C",
      role: "Founder",
      organisation:
        "Rapstar Ltd (Management Services for Musicians, Creators and Influencers)",
      service: "Digital Marketing",
      clientProblem:
        "The client wanted to strengthen brand awareness, grow its digital audience and improve the quality of its lead generation. The challenge wasn't simply reaching more people, but attracting the right audience, improving engagement and turning interest into meaningful business opportunities within a competitive entertainment industry.",
      solution:
        "GFA delivered a targeted digital marketing strategy focused on audience growth, campaign optimisation and lead generation. This included analysing hot and cold leads, reviewing and restructuring advertising sets, implementing performance-led retargeting based on customer behaviour, and providing ongoing strategic guidance around content, engagement and campaign direction. Over an 18-month period, this contributed to growing the brand's Instagram following from 1,500 to 11,000 and its YouTube subscribers from 800 to 16,800.",
      permissionToPublish: true,
    },
    {
      id: 3,
      quote:
        "In the creative industry, finding the right people is a PAIN! And finding people who are not only good at what they do but actually understand your vision, work well with your brand and deliver when needed? That's a whole other heartbreak! GFA has genuinely made that side of the business so much easier. They took the time to understand what we needed and sourced a great selection of creatives and partners who actually aligned. Most things that would normally turn into five different problems (and quickly become overwhelming) are now so much easier to manage. Flexible and well managed process that's made a noticeable difference to how we approach projects and bring people together. Now there’s more time focusing on what matters & less time spent chasing people and putting out fires. The GFA way. Confirmed.",
      name: "Tobi Y",
      role: "CEO",
      organisation:
        "23 Network Ltd (Creative Services & Brand Management)",
      service: "Creative Solutions",
      clientProblem:
        "Sourcing reliable creative partners and suppliers for business projects and client activations was becoming increasingly challenging. Finding the right mix of video editors, graphic designers, media personalities, photographers, videographers and fashion brands required considerable time and coordination. The client needed a more streamlined way to identify suitable collaborators, manage different portfolios and ensure every partnership aligned with the brand's identity and project requirements.",
      solution:
        "GFA sourced, shortlisted and presented a tailored selection of creative professionals, suppliers and potential brand partners based on the client's requirements, project objectives and brand direction. Alongside sourcing, GFA assisted with coordinating the process and managing communication across different stakeholders, helping the client review portfolios, explore suitable partnerships and progress projects more efficiently. This provided a more structured and flexible approach to creative collaboration, allowing the brand to set its own pace by tackling each operational bottleneck before progressing projects and clientele.",
      permissionToPublish: true,
    },
    {
      id: 4,
      quote:
        "Starting a new business venture is exciting but characterised by having too much going on and little time to waste. I felt like I was constantly chasing my tail, jumping from client work to coordinating bookings, dealing with enquiries and customer requests, all while trying to keep some sort of personal life intact. There just weren't enough hours in the day. However, GFA has been a solid game changer. What started as a bit of strategic guidance quickly turned into so much more. The biggest difference? I'm no longer trying to do everything at once. Now I’m attending to clients quicker and getting things done instead of being caught in cycles of operational headaches.",
      name: "Jasmine O",
      role: "Operations Manager",
      organisation:
        "Jasmine's Finest (Lifestyle Services & Brand Management)",
      service: "Managed Virtual Assistance & Business Support",
      clientProblem:
        "Starting and managing a growing business brought an increasing number of operational demands, leaving the client with limited time to focus on core services and business development. Balancing client work, booking coordination, customer enquiries, administrative responsibilities and day-to-day operations was becoming increasingly difficult, particularly in a fast-paced industry where time and responsiveness is essential.",
      solution:
        "What began as an advisory and strategy-led partnership evolved into a wider managed support service. GFA supported the business with executive tasks, business planning and development, drafting reports and correspondence, and reviewing contracts. Additional creative support included developing promotional brand assets such as digital flyers, Instagram and TikTok content. Beyond day-to-day execution, GFA also introduced ideas and provided guidance and training around innovation, process improvement and automation, helping the client explore more efficient ways of managing and growing the business. This flexible approach allowed the client to access both strategic input and practical support as business needs evolved.",
      permissionToPublish: true,
    },
  ];
  
  export const publishedTestimonials = testimonials.filter(
    (testimonial) => testimonial.permissionToPublish
  );
  