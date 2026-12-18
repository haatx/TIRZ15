// Site numbers and report page references follow the approved artwork opportunity map.
window.TIRZ = {
  sites: [
    ['001','Emancipation and Walker',12,'This is the first of 7 street crossings on the Columbia Tap Trail.'],
    ['002','Emancipation and Polk',14],
    ['003','Bastrop Promenade',15,'The study area spans 6 blocks from Walker to Bell. The We Love Houston sculpture is off Polk.'],
    ['004','McKinney and Ennis',17],
    ['005','Emancipation and Leeland',18],
    ['006','Columbia Tap Trail',20,'The first of 7 street crossings is at site 001. Nine painted planters are near the Walker entrance.'],
    ['007','Texas and St. Emanuel',21],
    ['008','St. Emanuel and Polk',22],
    ['009','St. Emanuel and Dallas',23],
    ['010','McKinney and St. Emanuel',25],
    ['011','Bell and Hutchins',26],
    ['012','McKinney and Nagle',27],
    ['013','Polk and St. Charles',28],
    ['014','Polk and Live Oak',30],
    ['015','Leeland and Hutchins',31],
    ['016','St. Joseph Pkwy and Hutchins',32],
    ['017','St. Joseph Pkwy and St. Emanuel',33]
  ],
  // The swatches preserve the plan's progression with darker tones for the light ground.
  legends: {
    condition:[
      ['A','Flat, 5 ft or wider','#286438'],
      ['B','Flat, under 5 ft','#849c26'],
      ['C','Poor, 5 ft or wider','#d8870a'],
      ['D','Poor, under 5 ft','#ec3233'],
      ['E','No sidewalk','#74142e'],
      ['U','Under construction','#1553ca']
    ],
    repairs:[['repairs','Sidewalk repair','#d43837'],['points','Curb ramp location','#c32634']],
    priority:[['priority','Priority segment','#c61736'],['secondary','Secondary segment','#ef6738'],['eligible','Eligible within another project','#d9a008'],['points','Curb ramp location','#c32634']],
    safety:[['1','Least safe','#d62d29'],['2','Lower rating','#d58f00'],['3','Higher rating','#87a01c'],['4','Most safe','#106443']],
    appeal:[['1','Least attractive','#d29e01'],['2','Lower rating','#e85221'],['3','Higher rating','#cd1878'],['4','Most attractive','#394fa4']]
  },
  layers: {
    parcel:['By parcel','Sidewalks by parcel','condition','The survey rated each stretch of sidewalk along a property separately.','Fig. A.21, p. A32',10],
    block:['By block','Sidewalks by block','condition','Each side of a block takes the lowest rating of any parcel along that side.','Fig. 5, p. 19 and Fig. A.22, p. A33',3],
    safety:['Perceived safety','Perceived safety','safety','The survey team considered tripping hazards, sight lines, and physical barriers. These are subjective ratings.','Fig. A.26, p. A36',14],
    appeal:['Attractiveness','Attractiveness','appeal','The survey team rated how attractive each stretch of sidewalk felt. These are subjective ratings.','Fig. A.27, p. A36',14],
    repairs:['Remaining repairs','Remaining repairs','repairs','These sidewalks and curb ramps would still need work outside the projects recommended in the plan.','Fig. 33, p. 54',4],
    priority:['Repair priorities','Repair priorities','priority','Priority repairs cover 100 ft or less and would make a full block passable. Secondary repairs are longer or more difficult.','Fig. 34, p. 55',5],
    after:['Projected conditions','Projected conditions','condition','The plan shows how sidewalks could look if crews completed every recommendation. No completion dates are implied.','Fig. 38, p. 64',6],
    compare:['Compare conditions','Survey and projection','condition','Move the divider to compare the 2021 parcel survey with the plan\'s projected improvements.','Figs. 37 and 38, p. 64',6]
  }
};
