export type Service = {
  no: string;
  callsign: string;
  title: string;
  short: string;
  description: string;
  /** 0 = inner ring (low altitude), 1 = middle, 2 = outer (high altitude) */
  ring: 0 | 1 | 2;
  /** starting bearing in degrees, 0 = north */
  bearing: number;
  altitude: string;
  squawk: string;
};

export const services: Service[] = [
  {
    no: "01",
    callsign: "FD-WEB",
    title: "Web Development",
    short: "WEB",
    description:
      "Building purposeful, high-performing websites that establish your digital presence, connect with your audience and support your business goals.",
    ring: 0,
    bearing: 40,
    altitude: "FL120",
    squawk: "4101",
  },
  {
    no: "02",
    callsign: "FD-APP",
    title: "Web Application Development",
    short: "APP",
    description:
      "Creating interactive, tailored web applications that simplify complex tasks, improve workflows and deliver better experiences for your users.",
    ring: 1,
    bearing: 110,
    altitude: "FL240",
    squawk: "4202",
  },
  {
    no: "03",
    callsign: "FD-SFT",
    title: "Software Development",
    short: "SFT",
    description:
      "Engineering custom software solutions that address specific business challenges, eliminate limitations and support the way your business operates.",
    ring: 2,
    bearing: 200,
    altitude: "FL350",
    squawk: "4303",
  },
  {
    no: "04",
    callsign: "FD-SYS",
    title: "System Development",
    short: "SYS",
    description:
      "Designing and developing integrated systems that bring your business operations together, improve coordination and make everyday processes more efficient.",
    ring: 2,
    bearing: 20,
    altitude: "FL370",
    squawk: "4404",
  },
  {
    no: "05",
    callsign: "FD-AUT",
    title: "Automation & Integration",
    short: "AUT",
    description:
      "Connecting your tools, automating repetitive tasks and streamlining workflows to reduce manual effort and let your business operate more efficiently.",
    ring: 1,
    bearing: 290,
    altitude: "FL260",
    squawk: "4505",
  },
  {
    no: "06",
    callsign: "FD-SEO",
    title: "SEO & Digital Optimisation",
    short: "SEO",
    description:
      "Improving your digital presence through search visibility, performance enhancements and data-driven optimisation that helps your business reach and engage the right audience.",
    ring: 0,
    bearing: 220,
    altitude: "FL100",
    squawk: "4606",
  },
];
