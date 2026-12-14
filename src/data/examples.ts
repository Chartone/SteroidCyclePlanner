// Preset protocols that open directly in the plotter through its query string format.

export interface ExampleProtocol {
  title: string;
  query: string;
}

export interface ExampleGroup {
  heading: string;
  items: ExampleProtocol[];
}

export const exampleGroups: ExampleGroup[] = [
  {
    heading: 'AAS Cycles',
    items: [
      {
        title: '12-Week Beginner Testosterone Cycle',
        query:
          'c1=steroids&m1=testosterone&g1=enanthate&o1=0&d1=250&f1=1&e1=16&q1=3.5&p1=false&c2=pharma&m2=arimidex&g2=-&o2=0&d2=0.5&f2=1&e2=16&q2=3.5&p2=false&l=18&t=12-Week%20Beginner%20Testosterone%20Cycle%20from%20%2Fr%2Fsteroids&a=SteroidPlotterAdmin',
      },
      {
        title:
          'Test Cyp, NPP, Primo, HCG & HGH Cycle with Testosterone Propionate Frontloading (Cruise to Blast to Cruise)',
        query:
          'c1=steroids&m1=testosterone&g1=cypionate&o1=0&d1=80&f1=9&e1=20&q1=2.333333333333333&p1=false&c2=steroids&m2=testosterone&g2=cypionate&o2=0&d2=20&f2=9&e2=9&q2=2.333333333333333&p2=false&c3=steroids&m3=testosterone&g3=propionate&o3=0&d3=20&f3=9&e3=9&q3=7&p3=false&c4=steroids&m4=testosterone&g4=propionate&o4=1&d4=10&f4=9&e4=9&q4=7&p4=false&c5=steroids&m5=testosterone&g5=propionate&o5=2&d5=5&f5=9&e5=9&q5=7&p5=false&c6=steroids&m6=testosterone&g6=propionate&o6=3&d6=5&f6=9&e6=9&q6=7&p6=false&c7=steroids&m7=testosterone&g7=cypionate&o7=0&d7=40&f7=1&e7=8&q7=2.333333333333333&p7=false&c8=steroids&m8=nandrolone&g8=phenylpropionate&o8=0&d8=50&f8=9&e8=20&q8=2.333333333333333&p8=false&c9=steroids&m9=nandrolone&g9=phenylpropionate&o9=0&d9=50&f9=9&e9=9&q9=7&p9=false&c10=steroids&m10=primobolan&g10=injectable&o10=0&d10=40&f10=9&e10=20&q10=2.333333333333333&p10=false&c11=steroids&m11=primobolan&g11=injectable&o11=0&d11=40&f11=9&e11=9&q11=2.333333333333333&p11=false&c12=steroids&m12=primobolan&g12=injectable&o12=0&d12=40&f12=10&e12=10&q12=3.5&p12=false&c13=peptides&m13=hcg&g13=-&o13=0&d13=0.025&f13=1&e13=24&q13=2.333333333333333&p13=false&c14=steroids&m14=testosterone&g14=cypionate&o14=0&d14=40&f14=21&e14=24&q14=2.333333333333333&p14=false&c15=peptides&m15=hgh&g15=-&o15=0&d15=2&f15=1&e15=8&q15=2&p15=false&c16=peptides&m16=hgh&g16=-&o16=0&d16=3&f16=9&e16=20&q16=2&p16=false&c17=peptides&m17=hgh&g17=-&o17=0&d17=2&f17=21&e17=24&q17=2&p17=false&l=24&x=2024-03-04&t=Test%20Cyp%2C%20NPP%2C%20Primo%2C%20HCG%20%26%20HGH%20Cycle%20with%20Testosterone%20Propionate%20Frontloading%20(Cruise%20to%20Blast%20to%20Cruise)&a=SteroidPlotter%20Admin',
      },
      {
        title: '20-Week Test + Deca Cycle with NPP Frontloading',
        query:
          'c1=steroids&m1=testosterone&g1=cypionate&o1=0&d1=250&f1=1&e1=20&q1=3.5&p1=false&c2=steroids&m2=nandrolone&g2=phenylpropionate&o2=0&d2=250&f2=1&e2=1&q2=3.5&p2=false&c3=steroids&m3=nandrolone&g3=phenylpropionate&o3=0&d3=100&f3=2&e3=3&q3=3.5&p3=false&c4=steroids&m4=nandrolone&g4=decanoate&o4=0&d4=500&f4=1&e4=20&q4=7&p4=false&l=24&t=20-Week%20Test%20%2B%20Deca%20Cycle%20with%20NPP%20Frontloading&a=SteroidPlotter%20Admin',
      },
      {
        title: '20-Week AAS Cycle Including 6 Weeks of Anavar',
        query:
          'c1=steroids&m1=testosterone&g1=cypionate&o1=0&d1=250&f1=1&e1=20&q1=3.5&p1=false&c2=steroids&m2=primobolan&g2=injectable&o2=0&d2=125&f2=1&e2=20&q2=3.5&p2=false&c3=steroids&m3=nandrolone&g3=phenylpropionate&o3=0&d3=200&f3=1&e3=20&q3=3.5&p3=false&c4=steroids&m4=anavar&g4=-&o4=0&d4=25&f4=14&e4=20&q4=0.5&p4=false&l=22&t=20-Week%20AAS%20Cycle%20Including%206%20Weeks%20of%20Anavar&a=SteroidPlotter%20Admin',
      },
      {
        title: '12-Week Anabolic Steroid Cycle + PCT',
        query:
          'c1=steroids&m1=testosterone&g1=cypionate&o1=0&d1=250&f1=1&e1=12&q1=3.5&p1=false&c2=peptides&m2=hcg&g2=-&o2=0&d2=0.025&f2=1&e2=12&q2=2&p2=false&c3=pharma&m3=nolvadex&g3=-&o3=0&d3=20&f3=13&e3=20&q3=1&p3=false&l=20&t=12-Week%20Anabolic%20Steroid%20Cycle%20%2B%20PCT&a=SteroidPlotter%20Admin',
      },
      {
        title: 'Testosterone Sustanon 250',
        query:
          'c1=steroids&m1=testosterone&g1=propionate&o1=0&d1=30&f1=1&e1=12&q1=7&p1=false&c2=steroids&m2=testosterone&g2=phenylpropionate&o2=0&d2=60&f2=1&e2=12&q2=7&p2=false&c3=steroids&m3=testosterone&g3=isocaproate&o3=0&d3=60&f3=1&e3=12&q3=7&p3=false&c4=steroids&m4=testosterone&g4=decanoate&o4=0&d4=100&f4=1&e4=12&q4=7&p4=false&l=12&t=Testosterone%20Sustanon%20250&a=SteroidPlotter%20Admin',
      },
    ],
  },
  {
    heading: 'TRT/HRT Protocols',
    items: [
      {
        title: 'TRT 120mg – Compare Frequencies',
        query:
          'c1=steroids&m1=testosterone&g1=enanthate&o1=0&d1=240&f1=1&e1=16&q1=14&p1=true&c2=steroids&m2=testosterone&g2=enanthate&o2=0&d2=120&f2=1&e2=16&q2=7&p2=true&c3=steroids&m3=testosterone&g3=enanthate&o3=0&d3=60&f3=1&e3=16&q3=3.5&p3=true&l=16&t=TRT%20120mg%20%E2%80%93%20Compare%20Frequencies&a=SteroidPlotter%20Admin',
      },
      {
        title: 'NHS Nebido Protocol vs. Test Cyp Twice Per Week',
        query:
          'c1=steroids&m1=testosterone&g1=undecanoate (Nebido)&o1=0&d1=1000&f1=1&e1=7&q1=42&p1=false&c2=steroids&m2=testosterone&g2=undecanoate (Nebido)&o2=0&d2=1000&f2=18&e2=52&q2=84&p2=false&c3=steroids&m3=testosterone&g3=cypionate&o3=0&d3=50&f3=1&e3=52&q3=3.5&p3=true&l=52&t=NHS%20Nebido%20Protocol%20vs.%20Test%20Cyp%20Twice%20Per%20Week&a=SteroidPlotter%20Admin',
      },
      {
        title: '90mg Testosterone Cypionate + 750 IU of HCG',
        query:
          'c1=steroids&m1=testosterone&g1=cypionate&o1=0&d1=45&f1=1&e1=12&q1=3.5&p1=false&c2=peptides&m2=hcg&g2=-&o2=0&d2=0.0375&f2=1&e2=12&q2=3.5&p2=false&l=12&t=90mg%20Testosterone%20Cypionate%20%2B%20750%20IU%20of%20HCG&a=SteroidPlotter%20Admin',
      },
      {
        title: 'TRT+ Including Test Cyp, HCG, Anavar & HGH',
        query:
          'c1=steroids&m1=testosterone&g1=cypionate&o1=0&d1=100&f1=1&e1=12&q1=3.5&p1=false&c2=peptides&m2=hcg&g2=-&o2=0&d2=0.075&f2=1&e2=12&q2=3.5&p2=false&c3=steroids&m3=anavar&g3=-&o3=0&d3=10&f3=6&e3=12&q3=1&p3=false&c4=peptides&m4=hgh&g4=-&o4=0&d4=1&f4=1&e4=12&q4=1&p4=false&l=12&t=TRT%2B%20Including%20Test%20Cyp%2C%20HCG%2C%20Anavar%20%26%20HGH&a=SteroidPlotter%20Admin',
      },
      {
        title: 'Female HRT Protocol, including Testosterone',
        query:
          'c1=steroids&m1=estradiol&g1=Topical (EstroGel)&o1=0&d1=1.5&f1=1&e1=4&q1=1&p1=false&c2=steroids&m2=progesterone&g2=oral&o2=0&d2=200&f2=3&e2=4&q2=1&p2=false&c3=steroids&m3=testosterone&g3=cypionate&o3=0&d3=10&f3=1&e3=4&q3=7&p3=false&l=4&t=Female%20HRT%20Protocol%20including%20Estrogen%2C%20Progesterone%20%26%20Testosterone&a=SteroidPlotter%20Admin',
      },
    ],
  },
  {
    heading: 'Weightloss Protocols',
    items: [
      {
        title: 'Semaglutide Recommended Progression',
        query:
          'c1=peptides&m1=semaglutide&g1=Injections (Ozempic/Wegovy)&o1=0&d1=0.25&f1=1&e1=4&q1=7&p1=false&c2=peptides&m2=semaglutide&g2=Injections (Ozempic/Wegovy)&o2=0&d2=0.5&f2=5&e2=8&q2=7&p2=false&c3=peptides&m3=semaglutide&g3=Injections (Ozempic/Wegovy)&o3=0&d3=1&f3=9&e3=12&q3=7&p3=false&c4=peptides&m4=semaglutide&g4=Injections (Ozempic/Wegovy)&o4=0&d4=1.7&f4=13&e4=16&q4=7&p4=false&c5=peptides&m5=semaglutide&g5=Injections (Ozempic/Wegovy)&o5=0&d5=2.4&f5=17&e5=24&q5=7&p5=false&l=24&t=Semaglutide%20Recommended%20Progression&a=SteroidPlotter%20Admin',
      },
      {
        title: 'Tirzepatide Recommended Progression',
        query:
          'c1=peptides&m1=tirzepatide&g1=-&o1=0&d1=2.5&f1=1&e1=4&q1=7&p1=false&c2=peptides&m2=tirzepatide&g2=-&o2=0&d2=5&f2=5&e2=8&q2=7&p2=false&c3=peptides&m3=tirzepatide&g3=-&o3=0&d3=7.5&f3=9&e3=12&q3=7&p3=false&c4=peptides&m4=tirzepatide&g4=-&o4=0&d4=10&f4=13&e4=16&q4=7&p4=false&c5=peptides&m5=tirzepatide&g5=-&o5=0&d5=12.5&f5=17&e5=20&q5=7&p5=false&c6=peptides&m6=tirzepatide&g6=-&o6=0&d6=15&f6=21&e6=28&q6=7&p6=false&l=28&t=Tirzepatide%20Recommended%20Progression&a=SteroidPlotter%20Admin',
      },
      {
        title: 'Retatrutide Protocol',
        query:
          'c1=peptides&m1=retatrutide&g1=-&o1=0&d1=2&f1=1&e1=4&q1=7&p1=false&c2=peptides&m2=retatrutide&g2=-&o2=0&d2=4&f2=5&e2=8&q2=7&p2=false&c3=peptides&m3=retatrutide&g3=-&o3=0&d3=6&f3=9&e3=12&q3=7&p3=false&c4=peptides&m4=retatrutide&g4=-&o4=0&d4=8&f4=13&e4=24&q4=7&p4=false&l=24&t=Retatrutide%20Dosing%20Protocol&a=SteroidPlotter%20Admin',
      },
      {
        title: 'Peptide Weight Loss Protocol',
        query:
          'c1=peptides&m1=hgh&g1=null&o1=0&d1=1&f1=1&e1=8&q1=1&p1=false&c2=peptides&m2=tirzepatide&g2=-&o2=0&d2=2.5&f2=1&e2=8&q2=7&p2=false&c3=peptides&m3=retatrutide&g3=-&o3=4&d3=2&f3=1&e3=8&q3=7&p3=false&l=8&t=Peptide%20Weight%20Loss%20Protocol&a=SteroidPlotter%20Admin',
      },
      {
        title: '10-Week AAS Cutting Cycle',
        query:
          'c1=steroids&m1=testosterone&g1=cypionate&o1=0&d1=72&f1=1&e1=10&q1=2&p1=false&c2=steroids&m2=trenbolone&g2=acetate&o2=0&d2=50&f2=1&e2=10&q2=1&p2=false&c3=peptides&m3=hgh&g3=-&o3=0&d3=1&f3=1&e3=10&q3=0.5&p3=false&c4=peptides&m4=semaglutide&g4=Injections (Ozempic/Wegovy)&o4=0&d4=0.25&f4=1&e4=10&q4=5&p4=false&c5=pharma&m5=arimidex&g5=-&o5=0&d5=0.5&f5=1&e5=10&q5=7&p5=false&l=10&t=10-Week%20AAS%20Cutting%20Cycle&a=SteroidPlotter%20Admin',
      },
    ],
  },
];
