import type { Doctrine } from './types';

/**
 * Doctrine Explorer content. Every claim carries two labels (see EDITORIAL-STANDARDS.md):
 * its biblical basis (explicit statement, synthesis across texts, or interpretation) and how widely
 * Christians hold it (foundational, broad agreement, denominational, or outside Nicene Christianity).
 * Perspectives describe each tradition in terms its own teachers would recognize.
 */
export const DOCTRINES: Doctrine[] = [
  {
    id: 'godhead', topicId: '7.1', title: 'Trinity / Godhead',
    question: 'How does Scripture present one God alongside the Father, the Son, and the Holy Spirit?',
    explicit: [
      { ref: 'Deuteronomy 6:4', statement: 'The LORD is one.' },
      { ref: 'Isaiah 45:5–6', statement: 'There is no God beside the LORD.' },
      { ref: 'Matthew 3:16–17', statement: 'At Jesus’ baptism the Spirit descends and the Father speaks from heaven.' },
      { ref: 'Matthew 28:19', statement: 'Disciples are baptized in the name of the Father, the Son, and the Holy Ghost.' },
      { ref: 'John 1:1–3', statement: 'The Word was with God, and the Word was God; all things were made by him.' },
      { ref: 'John 20:28', statement: 'Thomas calls the risen Jesus Lord and God.' },
      { ref: 'Acts 5:3–4', statement: 'Lying to the Holy Ghost is called lying to God.' },
      { ref: 'Colossians 1:16–17', statement: 'All things were created by Christ and for him; he is before all things, and by him all things consist.' },
      { ref: 'Hebrews 1:8', statement: 'Of the Son God says, «Thy throne, O God, is for ever and ever».' },
      { ref: '2 Corinthians 13:14', statement: 'The grace of the Lord Jesus Christ, the love of God, and the communion of the Holy Ghost.' },
    ],
    synthesis: [
      { statement: 'Historic Christianity confesses one eternal God in three distinct persons: Father, Son and Holy Spirit. The doctrine brings together Scripture’s teaching on the oneness of God, the deity of the Son and the Spirit, and their personal distinction. The formal terms came after the New Testament; the teaching they summarize runs through it.', refs: ['Deuteronomy 6:4', 'Matthew 28:19', 'John 1:1', 'Acts 5:3–4', '2 Corinthians 13:14'], agreement: 'foundational' },
      { statement: 'The Son and the Spirit share the divine identity; neither is a created being.', refs: ['John 1:3', 'Colossians 1:16–17', 'Hebrews 1:8', 'Acts 5:3–4'], agreement: 'foundational' },
      { statement: 'The Old Testament anticipates distinctions within the one God, which become clearer in the New Testament.', refs: ['Genesis 1:26–27', 'Psalm 110:1', 'Isaiah 48:16', 'Daniel 7:13–14'], agreement: 'broad' },
    ],
    disputed: [
      {
        issue: 'How are the Father, Son, and Spirit related?',
        agreement: 'foundational',
        perspectives: [
          { tradition: 'Nicene Trinitarian (Catholic, Orthodox, Lutheran, Reformed, Anglican, Methodist, most Baptists and Pentecostals)', summary: 'One God in three co-equal, co-eternal persons who share one divine nature. Traditions differ on some finer points, such as how the Spirit proceeds, but share this confession.', refs: ['Matthew 28:19', 'John 1:1', 'John 15:26'] },
          { tradition: 'Seventh-day Adventist', summary: 'Adventists officially affirm one God: Father, Son and Holy Spirit, a unity of three co-eternal persons. Jesus Christ is fully divine, eternal and uncreated. Many early Adventist pioneers held other views, but the church’s official doctrine is Trinitarian.', refs: ['Matthew 28:19', '2 Corinthians 13:14', 'John 1:1–3'] },
          { tradition: 'Biblical Unitarian', summary: 'Only the Father is the one God; Jesus is the Messiah and a man, not God the Son.', refs: ['1 Corinthians 8:6', 'John 17:3', '1 Timothy 2:5'], outside: 'non-nicene' },
          { tradition: 'Jehovah’s Witnesses', summary: 'The Son is God’s first creation, through whom all else was made; the Holy Spirit is God’s active force, not a person.', refs: ['Colossians 1:15', 'John 14:28', 'Proverbs 8:22'], outside: 'non-nicene' },
          { tradition: 'Oneness Pentecostal', summary: 'One God who reveals himself as Father, Son and Spirit, without eternal personal distinctions.', refs: ['Colossians 2:9', 'Isaiah 9:6', 'Acts 2:38'], outside: 'non-nicene' },
        ],
      },
      {
        issue: 'How should Old Testament plural and divine-figure passages be read?',
        perspectives: [
          { tradition: 'Historic Christian reading', summary: 'Texts such as “Let us make man,” the angel of the LORD, Psalm 110:1 and Isaiah 48:16 hint at plurality within the one God, and some may show the Son before his incarnation. Most Christian interpreters hold both that the Trinity is anticipated in the Old Testament and that it becomes clearer through later revelation.', refs: ['Genesis 1:26–27', 'Genesis 16:7–13', 'Psalm 110:1', 'Hebrews 1:1–2'] },
          { tradition: 'Heavenly court or deliberative plural (some Christian scholars)', summary: 'Some Christian commentators read Genesis 1:26 as God addressing his heavenly court or deliberating with himself, and rest the doctrine of the Trinity on other texts.', refs: ['Genesis 1:26', '1 Kings 22:19–22', 'Isaiah 6:8'] },
          { tradition: 'Jewish interpretation', summary: 'The plurals are a plural of majesty, deliberation, or God addressing his heavenly court, and the angel of the LORD is a messenger bearing God’s authority. God is one, without distinction of persons.', refs: ['Deuteronomy 6:4', 'Isaiah 45:5–6'], outside: 'jewish' },
        ],
      },
      {
        issue: 'Is Michael the archangel the Son before his incarnation?',
        perspectives: [
          { tradition: 'Some Adventists and historic Protestant interpreters', summary: '“Michael” (“who is like God?”) is a title for the pre-incarnate Christ as commander of the heavenly host. On this view it describes his role and authority, not his origin; he is not a created angel. This is an interpretive question, not an essential Adventist doctrine.', refs: ['Daniel 10:13', 'Daniel 12:1', 'Revelation 12:7', '1 Thessalonians 4:16'] },
          { tradition: 'Most Christian traditions', summary: 'Michael is a created archangel, distinct from Christ. Hebrews 1 sets the Son above every angel, and in Jude 9 Michael does not rebuke Satan in his own name.', refs: ['Hebrews 1:4–14', 'Jude 9'] },
          { tradition: 'Jehovah’s Witnesses', summary: 'Jesus is Michael, within a Christology in which the Son is created. Sharing the identification does not mean sharing a view of Christ’s deity.', refs: ['1 Thessalonians 4:16', 'Jude 9'], outside: 'non-nicene' },
        ],
      },
    ],
    challenges: [
      { ref: 'Genesis 1:26–27', why: '“Let us” — plurality in God, a plural of majesty, or God addressing his heavenly court?' },
      { ref: 'John 14:28', why: 'Jesus says the Father is greater than he — in nature, or in his role as the incarnate Son?' },
      { ref: 'Colossians 1:15–17', why: '“Firstborn of every creature” — rank, or first created? Compare Psalm 89:27, where David, not his father’s first son, is made «firstborn, higher than the kings of the earth», and verses 16–17, where all things were created by him and he is before all things.' },
      { ref: 'Isaiah 9:6', why: '“The everlasting Father”: Oneness readers see the Son and Father as one person. Trinitarian readers take the title as the Messiah’s enduring, fatherly care for his people, not as erasing the distinction between the Father and the Son.' },
      { ref: '1 Corinthians 15:24–28', why: 'The Son is subject to the Father at the end.' },
      { ref: 'Mark 13:32', why: 'The Son does not know the day or the hour.' },
    ],
    synthesisPrompt: 'Classify each text above as monotheism, Father/Son/Spirit distinction, divinity claim, or interpretive challenge, then explain which model accounts for all four groups best — and where it strains.',
  },
  {
    id: 'justification', topicId: '7.2', title: 'Faith versus works / justification',
    question: 'On what basis is a person declared righteous before God, and what role do works play?',
    explicit: [
      { ref: 'Romans 3:28', statement: 'A man is justified by faith without the deeds of the law.' },
      { ref: 'James 2:24', statement: 'A man is justified by works, and not by faith only.' },
      { ref: 'James 2:22', statement: 'Faith wrought with Abraham’s works, and «by works was faith made perfect».' },
      { ref: 'Ephesians 2:8–10', statement: 'Saved by grace through faith, not of works; created in Christ Jesus unto good works.' },
      { ref: 'Galatians 2:16', statement: 'Not justified by the works of the law, but by the faith of Jesus Christ.' },
      { ref: 'Galatians 5:6', statement: 'What avails in Christ is «faith which worketh by love».' },
      { ref: 'Titus 3:5', statement: 'Not by works of righteousness, but according to his mercy he saved us.' },
    ],
    synthesis: [
      { statement: 'Salvation comes from God’s grace and is received through faith; it is not earned by human works. Good works are God’s purpose for those he saves: not a payment for salvation, but not optional either.', refs: ['Ephesians 2:8–10', 'Titus 3:5–8'], agreement: 'broad' },
      { statement: 'Many interpreters understand Paul and James to be addressing different questions: Paul, the basis of a sinner’s standing before God apart from works of the law; James, whether a claimed faith is alive.', refs: ['Romans 3:28', 'James 2:14–18'], agreement: 'broad' },
      { statement: 'James describes works as completing or maturing faith, not only making it visible (James 2:22). Paul likewise speaks of faith working through love (Galatians 5:6). Faith and works belong together.', refs: ['James 2:22', 'Galatians 5:6'], agreement: 'broad' },
      { statement: 'Both authors use Abraham, but different episodes: believing the promise (Genesis 15) and offering Isaac (Genesis 22).', refs: ['Romans 4:1–5', 'James 2:21–23', 'Genesis 15:6', 'Genesis 22:1–18'], agreement: 'broad' },
    ],
    disputed: [
      {
        issue: 'What does “justify” mean, and how do works relate to it?',
        perspectives: [
          { tradition: 'Lutheran', summary: 'Justification is God’s declaration that the sinner is righteous for Christ’s sake, received through faith alone. Good works flow from that faith as its fruit, never as its basis.', refs: ['Romans 4:5', 'Romans 3:28', 'Galatians 2:16'] },
          { tradition: 'Reformed / Presbyterian', summary: 'Faith itself is a gift of grace. Justification is a legal declaration, distinct from sanctification but never separated from it: those God justifies he also makes holy.', refs: ['Ephesians 2:8', 'Romans 5:1', 'Romans 8:30'] },
          { tradition: 'Baptist and Evangelical', summary: 'Justification by grace through faith alone, with good works as the fruit of living faith. Many James 2 readings see works as demonstrating genuine faith. Views differ on eternal security and the perseverance of believers.', refs: ['Romans 5:1', 'James 2:18', 'John 10:28'] },
          { tradition: 'Methodist / Wesleyan', summary: 'Prevenient grace enables every person to respond; justification is by faith; the Spirit then works sanctification toward perfect love. A believer can fall away by turning from faith.', refs: ['Titus 2:11', 'Romans 5:1', '1 Thessalonians 5:23', 'Hebrews 6:4–6'] },
          { tradition: 'Anglican', summary: 'We are accounted righteous only for the merit of Christ, by faith, not for our own works; good works are the fruit of a living faith (Articles XI–XII).', refs: ['Romans 3:24–28', 'James 2:17–18'] },
          { tradition: 'Seventh-day Adventist', summary: 'Justification is by faith in Christ’s righteousness alone. Sanctification follows as the Spirit transforms the believer, and loving obedience is the fruit of that faith, as in Revelation 14:12’s “the commandments of God, and the faith of Jesus.”', refs: ['Romans 3:24', 'Titus 3:5–7', 'Revelation 14:12'] },
          { tradition: 'Roman Catholic', summary: 'No one can merit initial justification; it is a free gift of grace, given in baptism. Justification includes inner renewal by the Spirit, and grace makes possible growth in holiness through faith working through love.', refs: ['Titus 3:5–7', 'Galatians 5:6', 'James 2:24'] },
          { tradition: 'Eastern Orthodox', summary: 'Salvation is theosis, sharing in God’s life. God initiates, enables and sustains it; human cooperation (synergy) is a response to grace, not an equal contribution.', refs: ['2 Peter 1:4', 'Philippians 2:12–13'] },
        ],
      },
    ],
    challenges: [
      { ref: 'James 2:24', why: 'Must be read directly beside Romans 3:28.' },
      { ref: 'Matthew 7:21–23', why: 'Profession without obedience is rejected.' },
      { ref: 'Philippians 2:12–13', why: 'Work out your salvation — because God works in you.' },
    ],
    synthesisPrompt: 'Explain the role of Abraham in both Romans 4 and James 2, citing the Genesis chapter each author relies on.',
  },
  {
    id: 'christ', topicId: '7.3', title: 'Nature and humanity of Christ',
    question: 'How does Scripture present Jesus as both divine and truly human?',
    explicit: [
      { ref: 'John 1:1', statement: 'The Word was God.' },
      { ref: 'John 1:14', statement: 'The Word was made flesh and dwelt among us.' },
      { ref: 'Philippians 2:6–7', statement: 'Being in the form of God, he took the form of a servant in human likeness.' },
      { ref: 'Colossians 2:9', statement: 'In him dwells all the fulness of the Godhead bodily.' },
      { ref: 'Hebrews 2:17', statement: 'He was made like his brethren in all things.' },
      { ref: 'Hebrews 4:15', statement: 'He was tempted in all points like as we are, yet without sin.' },
      { ref: '2 Corinthians 5:21', statement: 'He knew no sin, yet was made sin for us.' },
      { ref: '1 Peter 2:22', statement: 'He did no sin, neither was guile found in his mouth.' },
      { ref: '1 Timothy 2:5', statement: 'One mediator between God and men, the man Christ Jesus.' },
    ],
    synthesis: [
      { statement: 'Jesus is truly human, genuinely tempted, entirely without sin, and fully divine.', refs: ['John 1:14', 'Hebrews 4:15', '2 Corinthians 5:21', 'Colossians 2:9'], agreement: 'foundational' },
      { statement: 'Taking on humanity did not reduce or suspend his deity.', refs: ['Philippians 2:6–7', 'Colossians 2:9'], agreement: 'foundational' },
      { statement: 'Christ is one person with a full divine nature and a full human nature (Council of Chalcedon, 451).', refs: ['John 1:14', 'Philippians 2:6–7', 'Hebrews 2:17'], agreement: 'broad' },
    ],
    disputed: [
      {
        issue: 'What does it mean that he “emptied himself” (Philippians 2:7)?',
        perspectives: [
          { tradition: 'Classical Christology', summary: 'He took on humanity and a servant’s role without ceasing to possess any divine attribute.', refs: ['Philippians 2:6–8', 'Colossians 2:9'] },
          { tradition: 'Moderate kenotic reading (some Protestants)', summary: 'He voluntarily accepted human limitations and restrained the independent use of divine prerogatives, without surrendering his divine nature. Stronger kenotic theories, which say he gave up certain divine attributes, remain controversial.', refs: ['Philippians 2:7', 'Mark 13:32', 'Luke 2:52'] },
        ],
      },
      {
        issue: 'Did Christ take an unfallen or a fallen human nature?',
        perspectives: [
          { tradition: 'Pre-fall emphasis (many Evangelicals; some Adventists)', summary: 'Christ took genuine humanity without inherited moral corruption, while experiencing the suffering and physical weakness of fallen humanity, such as fatigue and mortality.', refs: ['Luke 1:35', 'Hebrews 7:26'] },
          { tradition: 'Post-fall emphasis (some Adventists, some other theologians)', summary: 'Christ took humanity in its fallen historical condition, subject to suffering, mortality and real temptation, while remaining entirely sinless. Advocates differ on what inherited tendencies this includes.', refs: ['Romans 8:3', 'Hebrews 2:14–18'] },
        ],
      },
      {
        issue: 'How should the union of divine and human be expressed?',
        perspectives: [
          { tradition: 'Chalcedonian (Catholic, Eastern Orthodox, most Protestants)', summary: 'One person in two natures, divine and human, without confusion, change, division or separation.', refs: ['John 1:14', 'Hebrews 2:17'] },
          { tradition: 'Oriental Orthodox (Coptic, Armenian, Ethiopian, Syriac)', summary: 'Christ is fully divine and fully human, expressed as “one incarnate nature of God the Word” (miaphysite), rejecting both mixture and division. Modern dialogues have found much of the difference to be one of terminology.', refs: ['John 1:14', 'Colossians 2:9'] },
        ],
      },
    ],
    challenges: [
      { ref: 'Luke 2:52', why: 'Jesus grew in wisdom and stature.' },
      { ref: 'Mark 13:32', why: 'Limited knowledge of the day and hour.' },
      { ref: 'Philippians 2:7', why: 'He took the form of a servant; the passage does not list divine attributes he stopped possessing.' },
      { ref: 'Hebrews 5:8', why: 'He learned obedience through suffering.' },
    ],
    synthesisPrompt: 'Sort the texts into divinity, humanity, and mediatorial role. Which ones fit more than one category?',
  },
  {
    id: 'covenant', topicId: '7.4', title: 'Law, grace, and covenant',
    question: 'What continues and what changes between the Sinai covenant and the new covenant?',
    explicit: [
      { ref: 'Jeremiah 31:33', statement: 'God will write his law in their hearts.' },
      { ref: 'Matthew 5:17', statement: 'Jesus came not to destroy the law, but to fulfil.' },
      { ref: 'Matthew 5:21–28', statement: 'Jesus carries the commandments against murder and adultery to anger and lust in the heart.' },
      { ref: 'Romans 3:31', statement: 'Faith does not make void the law; we establish the law.' },
      { ref: 'Romans 6:14', statement: 'Ye are not under the law, but under grace.' },
      { ref: 'Romans 7:12', statement: 'The law is holy, and the commandment holy, and just, and good.' },
      { ref: 'Hebrews 8:13', statement: 'The first covenant is made old and ready to vanish away.' },
      { ref: 'Acts 15:28–29', statement: 'Gentile believers are given limited requirements, not circumcision.' },
      { ref: '1 John 5:3', statement: 'This is the love of God, that we keep his commandments: and his commandments are not grievous.' },
    ],
    synthesis: [
      { statement: 'Keeping the commandments does not save anyone; salvation is by grace through faith, and obedience is love’s response.', refs: ['Ephesians 2:8–10', 'John 14:15', 'Romans 3:31'], agreement: 'broad' },
      { statement: 'The sacrificial and priestly system finds its fulfillment in Christ’s sacrifice and priesthood.', refs: ['Hebrews 8:1–6', 'Hebrews 10:1–14'], agreement: 'broad' },
      { statement: 'Dividing the laws of Sinai into moral, ceremonial and civil is a theological framework, long used and helpful to many, but not a classification Scripture itself states.', refs: ['Matthew 22:37–40', 'Hebrews 10:1'], agreement: 'broad' },
    ],
    disputed: [
      {
        issue: 'How should the Mosaic law apply to Christians?',
        perspectives: [
          { tradition: 'Threefold division (a framework used by Reformed, Catholic, Adventist and others)', summary: 'Moral law continues; ceremonial law is fulfilled in Christ; civil law applied to Israel as a nation.', refs: ['Matthew 5:17–19', 'Romans 13:8–10', 'Hebrews 10:1'] },
          { tradition: 'Seventh-day Adventist', summary: 'Adventists understand all ten commandments, including the seventh-day Sabbath, as enduring expressions of God’s moral will and character. They note that no text revokes any of the ten, and that Jesus deepened them to the heart against mere legalism. The new covenant writes this law on the heart rather than abolishing it. Obedience does not earn salvation; it grows through faith, love and the Holy Spirit. The ceremonial laws pointing to Christ ended at the cross.', refs: ['Psalm 40:8', 'Matthew 5:17–28', 'Hebrews 8:10', 'Romans 7:12', 'Revelation 14:12'] },
          { tradition: 'Lutheran', summary: 'The law and the gospel are distinguished: the law shows sin and guides the believer, while only the gospel saves. The Sabbath command is fulfilled in gladly hearing God’s word, not in a required day.', refs: ['Romans 3:20', 'Galatians 3:24', 'Colossians 2:16–17'] },
          { tradition: 'New Covenant theology / Dispensational views', summary: 'The Mosaic covenant ended as a unit; Christians are under the “law of Christ,” with moral content re-expressed in the New Testament.', refs: ['Galatians 3:24–25', 'Romans 7:4–6', '1 Corinthians 9:21'] },
        ],
      },
    ],
    challenges: [
      { ref: 'Galatians 3:19–25', why: 'The law as a schoolmaster until Christ.' },
      { ref: 'Romans 7:4–6', why: 'Believers have become dead to the law.' },
      { ref: 'Matthew 5:18–19', why: 'Not one jot or tittle passes until all is fulfilled.' },
      { ref: '2 Corinthians 3:7–11', why: 'Paul calls the ministry “written and engraven in stones” a glory “to be done away.” Others cite this against the commandments’ continuing role; Sabbath-keepers read it as the old covenant ministry passing, not the law itself.' },
    ],
    synthesisPrompt: 'Explain what changes and what continues across covenants, citing at least one text for each side.',
  },
  {
    id: 'sabbath', topicId: '7.5', title: 'Sabbath and rest',
    question: 'What does Scripture teach about the Sabbath, and is a weekly day binding for Christians?',
    explicit: [
      { ref: 'Genesis 2:2–3', statement: 'God rested on the seventh day, blessed and sanctified it.' },
      { ref: 'Exodus 20:8–11', statement: 'Remember the sabbath day; grounded in creation.' },
      { ref: 'Deuteronomy 5:12–15', statement: 'Keep the sabbath; grounded in deliverance from Egypt.' },
      { ref: 'Isaiah 58:13', statement: 'Call the sabbath a delight, the holy of the LORD, honourable.' },
      { ref: 'Mark 2:27–28', statement: 'The sabbath was made for man; the Son of man is Lord of the sabbath.' },
      { ref: 'Matthew 12:12', statement: 'It is lawful to do well on the sabbath days.' },
      { ref: 'Luke 4:16', statement: 'Jesus went to the synagogue on the sabbath as his custom was.' },
      { ref: 'Colossians 2:14', statement: 'Christ blotted out the handwriting of ordinances that was against us, nailing it to his cross.' },
      { ref: 'Colossians 2:16–17', statement: 'Let no one judge you in meat, drink, a holyday, new moon, or sabbath days — these are a shadow of things to come; the body is of Christ.' },
      { ref: 'Hebrews 4:4', statement: 'God rested the seventh day from all his works.' },
      { ref: 'Hebrews 4:9', statement: 'There remains a rest (sabbatismos) for the people of God.' },
    ],
    synthesis: [
      { statement: 'Scripture identifies the seventh day of the week as the Sabbath. Christians agree far more on this than on whether it still binds them.', refs: ['Genesis 2:2–3', 'Exodus 20:10', 'Luke 23:56'], agreement: 'broad' },
      { statement: 'Sabbath rest is grounded in both creation and redemption.', refs: ['Exodus 20:11', 'Deuteronomy 5:15'], agreement: 'broad' },
      { statement: 'The Sabbath was given as a gift and a delight, not a burden. Jesus challenged burdensome rules about it while honoring its purpose of rest and mercy.', refs: ['Mark 2:27–28', 'Isaiah 58:13–14', 'Matthew 12:1–13', 'Matthew 11:28'], agreement: 'broad' },
      { statement: 'Sabbatismos (Hebrews 4:9) can mean Sabbath observance or Sabbath rest. The word matters, but on its own it does not settle how the passage applies.', refs: ['Hebrews 4:9'], agreement: 'broad' },
    ],
    disputed: [
      {
        issue: 'Does the seventh-day Sabbath still bind Christians, and what is Sunday’s place?',
        perspectives: [
          { tradition: 'Seventh-day Adventist', summary: 'The seventh-day Sabbath is a continuing moral obligation: a creation gift, part of the Decalogue, kept by Jesus. Sunday is not a divinely instituted replacement.', refs: ['Genesis 2:2–3', 'Exodus 20:8–11', 'Luke 4:16', 'Luke 23:56'] },
          { tradition: 'Seventh Day Baptist', summary: 'Believers continue to keep the seventh-day Sabbath; Sunday does not replace it.', refs: ['Exodus 20:8–11', 'Mark 2:27–28'] },
          { tradition: 'Westminster Reformed', summary: 'The seventh day was the original Sabbath; since the resurrection the first day is the Christian Sabbath, to be kept holy.', refs: ['Exodus 20:8–11', 'Acts 20:7', 'Revelation 1:10'] },
          { tradition: 'Roman Catholic', summary: 'The Sabbath belonged to the old covenant; the Lord’s Day, Sunday, fulfills its spiritual meaning and is the day of obligation.', refs: ['Acts 20:7', '1 Corinthians 16:2', 'Revelation 1:10'] },
          { tradition: 'Eastern Orthodox', summary: 'Sunday is the principal celebration of the resurrection, while Saturday keeps a distinct liturgical honor as the Sabbath, marked in worship and in the church’s calendar.', refs: ['Revelation 1:10', 'Genesis 2:2–3'] },
          { tradition: 'Lutheran', summary: 'No particular day is binding as a Mosaic command; Sunday is the church’s traditional day for hearing God’s word.', refs: ['Colossians 2:16–17', 'Romans 14:5–6'] },
          { tradition: 'Many Baptists and Evangelicals', summary: 'The Sabbath is fulfilled in Christ and no particular day is binding, though weekly worship and rest are wise; Sunday is the customary day of worship.', refs: ['Colossians 2:16–17', 'Romans 14:5–6', 'Matthew 11:28'] },
          { tradition: 'Methodist / Wesleyan', summary: 'Emphasizes regular worship and rest on the Lord’s Day, with varying practice.', refs: ['Hebrews 10:25', 'Revelation 1:10'] },
        ],
      },
      {
        issue: 'What is the “rest” that remains in Hebrews 4?',
        perspectives: [
          { tradition: 'Seventh-day Sabbath (Seventh-day Adventist, Seventh Day Baptist)', summary: 'Verse 9 chooses sabbatismos and verse 4 links the rest to the seventh day. The weekly Sabbath remains for God’s people as a sign and foretaste of the rest of grace entered by faith; resting from our own works (v. 10) and keeping the day belong together.', refs: ['Hebrews 4:4', 'Hebrews 4:9–10', 'Genesis 2:2–3', 'Ezekiel 20:12'] },
          { tradition: 'Fulfilled in Christ (many Evangelicals)', summary: 'The rest is salvation, entered by faith and completed in the age to come. The weekly Sabbath foreshadowed it, and no particular day is now required.', refs: ['Hebrews 4:3', 'Hebrews 4:10', 'Matthew 11:28'] },
          { tradition: 'Christian Sabbath on Sunday (Reformed / Westminster)', summary: 'A Sabbath-keeping remains for the church, observed on the Lord’s Day since the resurrection.', refs: ['Hebrews 4:9', 'Revelation 1:10'] },
        ],
      },
      {
        issue: 'What is the “handwriting of ordinances” nailed to the cross (Colossians 2:14)?',
        perspectives: [
          { tradition: 'Record of debt (many scholars across traditions)', summary: 'Cheirographon (G5498) means a handwritten bond or certificate of debt: the charge of our sins against us, cancelled at the cross. On this view the verse is about forgiveness, not about which laws continue.', refs: ['Colossians 2:13–14'] },
          { tradition: 'Condemning legal document', summary: 'The decrees of the law as they stood against us, condemning sinners; Christ removed their condemnation.', refs: ['Colossians 2:14', 'Romans 8:1–3'] },
          { tradition: 'Mosaic ordinances', summary: 'The regulations of the Mosaic law, set aside in Christ. Sabbath-keepers who hold this reading limit it to the ceremonial ordinances, not the Ten Commandments, which were written by God’s finger and kept inside the ark.', refs: ['Ephesians 2:15', 'Exodus 31:18', 'Deuteronomy 31:26'] },
        ],
      },
      {
        issue: 'Which sabbaths are meant in Colossians 2:16?',
        perspectives: [
          { tradition: 'Seventh-day Adventist (ceremonial sabbaths)', summary: 'The annual feast sabbaths of Leviticus 23, listed with meat and drink offerings, holydays and new moons as shadows fulfilled in Christ. The weekly Sabbath is rooted in creation and set in the Decalogue, which Adventists distinguish from ceremonial shadows.', refs: ['Leviticus 23:24–32', 'Colossians 2:16–17', 'Genesis 2:2–3', 'Exodus 20:8–11'] },
          { tradition: 'Weekly Sabbath included (most other traditions)', summary: 'The sequence holyday, new moon, sabbath runs yearly, monthly, weekly, as in 1 Chronicles 23:31, 2 Chronicles 2:4, Ezekiel 45:17 and Hosea 2:11, so the weekly Sabbath is in view. Its predating sin does not by itself rule out its also being a shadow.', refs: ['Colossians 2:16–17', 'Ezekiel 45:17', 'Hosea 2:11', '1 Chronicles 23:31'] },
          { tradition: 'Weekly Sabbath included, not abolished (some Sabbath-keeping scholars)', summary: 'The weekly Sabbath may be in the list, but Paul’s target is false teachers judging believers by ascetic rules about how such days are kept, not the day itself.', refs: ['Colossians 2:16–23'] },
        ],
      },
    ],
    challenges: [
      { ref: 'Romans 14:5–6', why: 'One esteems one day above another — which days are in view?' },
      { ref: 'Hebrews 4:10', why: '“He that is entered into his rest” — the believer, or Christ, who has finished his work?' },
      { ref: 'Luke 23:56', why: 'Followers rested on the sabbath after the crucifixion — must be discussed by Sunday views.' },
      { ref: 'Acts 20:7', why: 'Believers gather on the first day of the week — a regular day of worship, or one occasion?' },
    ],
    synthesisPrompt: 'Compare the creation (Genesis 2), Sinai (Exodus 20 / Deuteronomy 5), and new-covenant (Colossians 2 / Hebrews 4) arguments.',
  },
  {
    id: 'death', topicId: '7.6', title: 'Death, soul, and resurrection',
    question: 'What happens to a person at death, between death and the resurrection, and at the end?',
    explicit: [
      { ref: 'Genesis 2:7', statement: 'God formed man of dust, breathed life, and man became a living soul.' },
      { ref: 'Genesis 3:22–24', statement: 'Fallen humanity is barred from the tree of life, lest they live for ever.' },
      { ref: 'Ecclesiastes 9:5–6', statement: 'The dead know not any thing, and have no more portion in anything done under the sun.' },
      { ref: 'Daniel 12:2', statement: 'Many that sleep in the dust shall awake.' },
      { ref: 'Matthew 10:28', statement: 'Fear him who is able to destroy both soul and body in hell.' },
      { ref: 'Luke 20:37–38', statement: 'God is not the God of the dead, but of the living: for all live unto him.' },
      { ref: 'John 11:11–14', statement: 'Jesus calls Lazarus’ death sleep.' },
      { ref: 'Romans 2:7', statement: 'Those who seek glory, honour and immortality receive eternal life.' },
      { ref: 'Philippians 1:23', statement: 'Paul desires to depart and be with Christ.' },
      { ref: '1 Corinthians 15:51–54', statement: 'The dead shall be raised incorruptible; this mortal must put on immortality.' },
      { ref: '1 Timothy 6:16', statement: 'God only hath immortality.' },
      { ref: 'Revelation 20:14', statement: 'Death and hell were cast into the lake of fire: this is the second death.' },
    ],
    synthesis: [
      { statement: 'The Christian hope centers on bodily resurrection at Christ’s return. Christians who believe in conscious existence after death affirm this too; the two are not competing beliefs.', refs: ['1 Thessalonians 4:16–17', '1 Corinthians 15:51–57'], agreement: 'foundational' },
    ],
    disputed: [
      {
        issue: 'Are the dead conscious between death and resurrection?',
        perspectives: [
          { tradition: 'Conscious intermediate state (Catholic, Orthodox, most Protestants)', summary: 'The person continues consciously after death, with Christ or apart from him, awaiting the resurrection of the body.', refs: ['Luke 23:43', 'Philippians 1:21–23', '2 Corinthians 5:8', 'Revelation 6:9–11'] },
          { tradition: 'Unconscious sleep (Seventh-day Adventist and others)', summary: 'Death is an unconscious sleep until the resurrection; a human being is a unity, not an immortal soul housed in a body.', refs: ['Ecclesiastes 9:5', 'John 11:11–14', 'Daniel 12:2', 'Psalm 146:4'] },
        ],
      },
      {
        issue: 'Is immortality natural to human beings, or given by God?',
        perspectives: [
          { tradition: 'Natural immortality of the soul (historic majority)', summary: 'God created the human soul to survive death; immortality belongs to it by creation.', refs: ['Matthew 10:28', 'Luke 20:38'] },
          { tradition: 'Conditional immortality (Seventh-day Adventist, some Evangelicals)', summary: 'Only God has immortality by nature; believers receive it as a gift at the resurrection.', refs: ['1 Timothy 6:16', 'Romans 2:7', '1 Corinthians 15:53–54', 'Genesis 3:22–24'] },
        ],
      },
      {
        issue: 'What is the final fate of the unredeemed?',
        perspectives: [
          { tradition: 'Eternal conscious punishment (historic majority)', summary: 'The lost remain conscious in everlasting separation from God.', refs: ['Matthew 25:46', 'Revelation 14:11', 'Mark 9:48'] },
          { tradition: 'Final destruction / annihilationism (Seventh-day Adventist, some Evangelicals)', summary: 'The wicked are destroyed in the second death and cease to exist; the fire is eternal in its effect.', refs: ['Matthew 10:28', 'Revelation 20:14', 'Malachi 4:1–3', 'Romans 6:23'] },
        ],
      },
      {
        issue: 'What of the departed before the resurrection, and should the living pray for them?',
        perspectives: [
          { tradition: 'Roman Catholic', summary: 'Those who die in God’s grace but not yet fully purified undergo purification (purgatory); the prayers of the living help them.', refs: ['1 Corinthians 3:13–15', 'Matthew 12:32'] },
          { tradition: 'Eastern Orthodox', summary: 'The church prays for the departed and the departed pray for us, but Orthodoxy does not define purgatory as Catholicism does.', refs: ['Luke 20:38', 'Hebrews 12:1'] },
          { tradition: 'Most Protestants', summary: 'The faithful are with Christ at death; there is no purification after death and no call to pray for the dead.', refs: ['2 Corinthians 5:8', 'Hebrews 9:27'] },
          { tradition: 'Seventh-day Adventist', summary: 'The dead sleep until the resurrection, so they neither need nor receive prayers.', refs: ['Ecclesiastes 9:5', '1 Thessalonians 4:13–16'] },
        ],
      },
    ],
    challenges: [
      { ref: 'Luke 23:43', why: 'Early Greek manuscripts lack modern punctuation, so where the comma goes is an interpretive choice. Nearly all modern translations read “To day shalt thou be with me in paradise,” noting that Jesus normally says “Verily I say unto thee” without adding “today.” Conditionalists read “I say unto thee to day,” pointing to John 20:17 (Jesus had not yet ascended), Acts 2:29–34, and solemn “today” declarations in Deuteronomy.' },
      { ref: 'Luke 16:19–31', why: 'The rich man and Lazarus — a parable using familiar imagery, or a description of the afterlife?' },
      { ref: 'Ecclesiastes 9:5–6', why: 'The question is the scope of the statement, not whether it is there: unconscious death, or the end of participation in life under the sun?' },
      { ref: 'Revelation 6:9–11', why: 'Souls under the altar — apocalyptic imagery or literal state?' },
    ],
    synthesisPrompt: 'Explain why Christians differ on what happens between death and resurrection, addressing genre and punctuation.',
  },
  {
    id: 'sanctuary', topicId: '7.7', title: 'Judgment and sanctuary',
    question: 'How do the Day of Atonement and the heavenly sanctuary of Hebrews relate to judgment?',
    explicit: [
      { ref: 'Leviticus 16:30', statement: 'On the Day of Atonement the priest makes atonement to cleanse the people.' },
      { ref: 'Hebrews 9:11–12', statement: 'Christ entered the holy place by his own blood, obtaining eternal redemption.' },
      { ref: 'Hebrews 9:24–26', statement: 'Christ entered heaven itself, appearing for us; once in the end of the world.' },
      { ref: 'Hebrews 7:25', statement: 'He ever liveth to make intercession for them.' },
      { ref: 'Daniel 7:9–10', statement: 'The judgment was set and the books were opened.' },
      { ref: 'Daniel 8:14', statement: 'Unto two thousand and three hundred days; then shall the sanctuary be cleansed.' },
      { ref: 'Daniel 8:20–21', statement: 'The ram is the kings of Media and Persia; the rough goat is the king of Grecia.' },
      { ref: 'Daniel 9:24–25', statement: 'Seventy weeks are determined; from the commandment to restore Jerusalem unto the Messiah.' },
      { ref: 'Revelation 14:7', statement: 'The hour of his judgment is come.' },
    ],
    synthesis: [
      { statement: 'Christ’s sacrifice was offered once for all at Calvary, and he continues his priestly ministry of intercession in heaven.', refs: ['Hebrews 10:12–14', 'Hebrews 7:25', 'Hebrews 9:24'], agreement: 'broad' },
      { statement: 'The Levitical Day of Atonement points forward to Christ’s sacrifice and priestly ministry.', refs: ['Leviticus 16:1–34', 'Hebrews 9:6–14'], agreement: 'broad' },
    ],
    disputed: [
      {
        issue: 'Daniel 8:14 and the timing and nature of judgment',
        perspectives: [
          { tradition: 'Historicist Adventist', summary: 'Step 1: read the 2,300 evenings-mornings as years (the day-for-a-year principle; Numbers 14:34, Ezekiel 4:6). Step 2: link Daniel 9’s seventy weeks to Daniel 8’s longer period, as its first part. Step 3: start both at the decree of Ezra 7, dated 457 BC. Step 4: count 2,300 years, allowing for no year zero, to AD 1844. Step 5: connect the sanctuary’s cleansing to Christ’s heavenly ministry and a pre-advent judgment. Each step is an interpretive link, not a statement of the text. Adventists hold that 1844 began a final phase of Christ’s priestly ministry, not a new sacrifice: his sacrifice was complete at Calvary (Fundamental Belief 24).', refs: ['Daniel 8:14', 'Daniel 9:24–27', 'Ezra 7:11–26', 'Numbers 14:34', 'Daniel 7:9–10', 'Revelation 14:7'] },
          { tradition: 'Antiochus IV / Maccabean reading', summary: 'Daniel 8:20–21 names Medo-Persia and Greece; the little horn rises from Greece’s successor kingdoms. Antiochus IV desecrated the temple in 167 BC, and it was rededicated in 164 BC. The 2,300 evenings-mornings (read as 1,150 days of offerings, or 2,300 days) fit that crisis.', refs: ['Daniel 8:9–14', 'Daniel 8:20–25'] },
          { tradition: 'Futurist reading (many Evangelicals)', summary: 'Many futurists see Antiochus as the historical fulfillment and a type of a future antichrist (“the time of the end,” 8:17, 19), without requiring the 2,300-day period itself to be fulfilled a second time.', refs: ['Daniel 8:17', 'Daniel 8:19', '2 Thessalonians 2:3–4'] },
          { tradition: 'Common reading of Hebrews in other traditions', summary: 'Christ entered the presence of God at his ascension; his once-for-all sacrifice completed atonement, he intercedes now, and the final judgment occurs at his return.', refs: ['Hebrews 9:12', 'Hebrews 10:12–14', 'Hebrews 6:19–20', 'Hebrews 7:25'] },
        ],
      },
    ],
    challenges: [
      { ref: 'Hebrews 9:12', why: '“Entered in once into the holy place” — which apartment, and when?' },
      { ref: 'Hebrews 6:19–20', why: '“Within the veil” at the ascension.' },
      { ref: 'Hebrews 10:12–14', why: 'One sacrifice for sins forever; sat down.' },
      { ref: 'Daniel 7:9–14', why: 'A court scene that precedes the Son of man receiving the kingdom.' },
    ],
    synthesisPrompt: 'Distinguish the text, the typological connection, and any chronology inferred from the texts.',
  },
  {
    id: 'mark-seal', topicId: '5.4', title: 'The mark of the beast and the seal of God',
    question: 'What are the mark of the beast and the seal of God, and can anyone receive either one without choosing it?',
    explicit: [
      { ref: 'Revelation 13:15', statement: 'As many as would not worship the image of the beast should be killed.' },
      { ref: 'Revelation 13:16–17', statement: 'All are caused to receive a mark in the right hand or forehead, so that no one may buy or sell without the mark, the name, or the number of the beast.' },
      { ref: 'Revelation 13:18', statement: 'The number is the number of a man: six hundred threescore and six.' },
      { ref: 'Revelation 14:9–11', statement: 'Whoever worships the beast and his image and receives his mark drinks the wine of God’s wrath.' },
      { ref: 'Revelation 14:12', statement: 'The saints keep the commandments of God and the faith of Jesus.' },
      { ref: 'Revelation 7:3', statement: 'God’s servants are sealed in their foreheads before the winds of judgment are released.' },
      { ref: 'Revelation 14:1', statement: 'The 144,000 have the Father’s name written in their foreheads.' },
      { ref: 'Ephesians 1:13', statement: 'Believers are sealed with the holy Spirit of promise.' },
      { ref: 'Ezekiel 20:12', statement: 'God gave his sabbaths as a sign, that they might know he is the LORD that sanctifies them.' },
      { ref: 'Daniel 3:4–6', statement: 'All must fall down and worship the golden image, or be cast into the furnace.' },
    ],
    synthesis: [
      { statement: 'The mark and the seal are about worship and allegiance. The hand and forehead echo the sign of God’s law in Deuteronomy, and the seal carries the Father’s name.', refs: ['Deuteronomy 6:8', 'Revelation 14:1', 'Revelation 14:9'], agreement: 'broad' },
      { statement: 'Revelation 13 echoes Daniel 3: an image, a command that all worship, and death for refusing. As with the three Hebrews, the pressure is real, but the choice remains a person’s own.', refs: ['Daniel 3:4–6', 'Daniel 3:16–18', 'Revelation 13:14–15'], agreement: 'broad' },
      { statement: 'Revelation links the mark with worship, allegiance and pressure, while chapter 14 sends God’s warning to all people. Many interpreters therefore see the mark as a matter of allegiance rather than an accidental physical act. Adventists especially stress that final accountability comes with a real opportunity to understand and choose.', refs: ['Revelation 13:15–17', 'Revelation 14:6–11'], agreement: 'denominational' },
      { statement: 'Outward observance without a changed heart is not the seal. Some kept the Sabbath strictly and still sought to destroy Jesus; God seals those who bear his name and character.', refs: ['Mark 3:2–6', 'Isaiah 58:13–14', 'Matthew 7:21–23', 'Revelation 14:5'], agreement: 'broad' },
    ],
    disputed: [
      {
        issue: 'What is the mark of the beast?',
        perspectives: [
          { tradition: 'Preterist (fulfilled in the first century)', summary: 'The beast is imperial Rome. A widely discussed interpretation reads 666 as “Nero Caesar” in Hebrew letters; some manuscripts read 616, which fits a Latin spelling. The mark is pressure to honor the emperor and Rome’s gods, which in some cities was bound up with trade and civic life.', refs: ['Revelation 13:16–18', 'Revelation 17:9–10'] },
          { tradition: 'Historicist (Reformers, Seventh-day Adventist)', summary: 'The beast is a religious-political power working through church history; the Reformers mostly identified it with the papacy. In traditional Adventist interpretation, the mark is Sunday observance made law and enforced in place of God’s seventh-day Sabbath. It does not identify today’s Sunday worshipers as having the mark: it concerns a future conflict over worship, divine authority, civil enforcement and informed allegiance.', refs: ['Revelation 13:1–8', 'Daniel 7:25', 'Revelation 14:9–12', 'Exodus 31:13'] },
          { tradition: 'Futurist (many Evangelicals, dispensationalists)', summary: 'The mark belongs to a future system of allegiance tied to the Antichrist or beast. Some expect a physical or technological identifier, while others read the mark more symbolically. Scripture names no technology, and past confident identifications have repeatedly failed.', refs: ['Revelation 13:16–17', '2 Thessalonians 2:3–4'] },
          { tradition: 'Idealist (symbolic)', summary: 'A pattern in every age: whenever a power demands the loyalty that belongs to God, the mark is being offered, and believers must choose.', refs: ['Revelation 13:8', '1 John 2:18'] },
        ],
      },
      {
        issue: 'What is the seal of God?',
        perspectives: [
          { tradition: 'Seventh-day Adventist', summary: 'The Holy Spirit seals. Adventist theology connects the Sabbath, the sign that God sanctifies (Ezekiel 20:12), with Revelation’s final sealing. The seal is a settling into truth and Christlike character, not Sabbath-keeping as an achievement; strict observance without that character is not the seal.', refs: ['Ezekiel 20:12', 'Exodus 31:13', 'Revelation 7:3', 'Revelation 14:12', 'Ephesians 4:30'] },
          { tradition: 'Most Protestants and Catholics', summary: 'The seal is the Holy Spirit given to every believer, marking them as God’s own; it is not tied to a particular day.', refs: ['Ephesians 1:13', 'Ephesians 4:30', '2 Corinthians 1:22'] },
          { tradition: 'Futurist reading of Revelation 7', summary: 'A specific end-time sealing of 144,000 servants (often read as Jewish believers) who are protected through the tribulation.', refs: ['Revelation 7:3–8', 'Revelation 9:4'] },
        ],
      },
    ],
    challenges: [
      { ref: 'Revelation 13:16', why: '“He causeth all”: does this describe compulsion, or pressure a person can still refuse?' },
      { ref: 'Revelation 14:6–11', why: 'Revelation’s visions do not always run in time order: chapter 13 already shows the mark enforced before chapter 14’s warning.' },
      { ref: 'Mark 3:2–6', why: 'Strict Sabbath-keepers watched to accuse Jesus and then plotted to destroy him: how can a sign of loyalty be kept without loyalty?' },
      { ref: 'Ephesians 1:13', why: 'Believers are already sealed with the Spirit: how does this relate to an end-time sealing?' },
      { ref: 'Revelation 13:18', why: '“Here is wisdom”: is 666 a name to calculate, a symbol of falling short, or both?' },
    ],
    synthesisPrompt: 'Read Revelation 13 beside Daniel 3. What does the parallel suggest about whether the mark can be forced on someone, and what makes the seal more than an outward observance?',
  },
  {
    id: 'church', topicId: '7.9', title: 'The church and its foundation',
    question: 'Who or what is the rock in Matthew 16:18, what authority did Peter receive, and was it meant to continue?',
    explicit: [
      { ref: 'Matthew 16:16', statement: 'Peter confesses, «Thou art the Christ, the Son of the living God».' },
      { ref: 'Matthew 16:18–19', statement: 'Thou art Peter, and upon this rock I will build my church; Peter receives the keys and the power to bind and loose.' },
      { ref: 'John 1:42', statement: 'Jesus names Simon Cephas, «which is by interpretation, A stone».' },
      { ref: 'Matthew 18:18', statement: 'The same power to bind and loose is given to the disciples together.' },
      { ref: 'John 20:21–23', statement: 'The risen Jesus sends the disciples and gives them authority to forgive and retain sins.' },
      { ref: 'Luke 22:32', statement: 'Jesus prays for Peter and tells him to strengthen his brethren.' },
      { ref: 'John 21:15–17', statement: 'Jesus tells Peter, «Feed my sheep».' },
      { ref: '1 Corinthians 3:11', statement: 'Other foundation can no man lay than that is laid, which is Jesus Christ.' },
      { ref: 'Ephesians 2:20', statement: 'The church is built on the foundation of the apostles and prophets, Christ being the chief corner stone.' },
      { ref: '1 Peter 5:1–4', statement: 'Peter calls himself a fellow elder under Christ, the chief Shepherd.' },
    ],
    synthesis: [
      { statement: 'Christ is the church’s ultimate foundation and chief cornerstone.', refs: ['1 Corinthians 3:11', 'Ephesians 2:20', '1 Peter 2:4–6'], agreement: 'foundational' },
      { statement: 'Christ being the foundation does not rule out a foundational role for Peter and the apostles: Ephesians 2:20 names both. The deeper disagreement is over what kind of authority Peter received and whether it passes to successors.', refs: ['Ephesians 2:20', 'Revelation 21:14'], agreement: 'broad' },
      { statement: 'Matthew records a wordplay between Peter’s name, Petros, and the rock, petra. The difference between the two Greek words does not by itself settle the interpretation: Petros is a masculine name and petra a feminine noun, and Jesus likely spoke Aramaic, where one word, kepha, could serve for both.', refs: ['Matthew 16:18', 'John 1:42'], agreement: 'broad' },
    ],
    disputed: [
      {
        issue: 'Who or what is the rock?',
        perspectives: [
          { tradition: 'Roman Catholic', summary: 'The rock is Peter himself, the one Jesus has just renamed.', refs: ['Matthew 16:18', 'John 1:42'] },
          { tradition: 'Eastern Orthodox', summary: 'Peter has a prominent place among the apostles, and the confession of Christ is foundational to the church; Orthodox writers can see both in the text.', refs: ['Matthew 16:16–18', 'Galatians 2:9'] },
          { tradition: 'Many Protestants (Lutheran, Reformed and others)', summary: 'The rock is Peter’s confession, the truth that Jesus is the Christ, the Son of the living God: in effect, the gospel itself.', refs: ['Matthew 16:16', '1 Corinthians 3:11'] },
          { tradition: 'Christ himself (Augustine in his later writings; many Adventists and other Protestants)', summary: 'Jesus points to himself, the one Peter has just confessed; Scripture elsewhere calls Christ the rock and the only foundation.', refs: ['1 Corinthians 10:4', '1 Corinthians 3:11', '1 Peter 2:4–8', 'Isaiah 28:16'] },
          { tradition: 'Many modern scholars across traditions', summary: 'Peter himself is the rock, as the first to confess Christ and the leading apostle, much as the apostles are called the church’s foundation. This need not imply an office handed on to later bishops.', refs: ['Ephesians 2:20', 'Revelation 21:14', 'Acts 2:14–41'] },
        ],
      },
      {
        issue: 'What authority did Peter receive, and what was shared with the other apostles?',
        perspectives: [
          { tradition: 'Roman Catholic', summary: 'Peter received a unique primacy: the keys (echoing the royal steward of Isaiah 22:22), the charge to strengthen his brethren and feed Christ’s sheep. The other apostles share the power to bind and loose, in communion with Peter.', refs: ['Matthew 16:19', 'Isaiah 22:22', 'Luke 22:32', 'John 21:15–17', 'Matthew 18:18'] },
          { tradition: 'Eastern Orthodox', summary: 'Peter held a first place of honor among equals; the authority to bind and loose belongs to all the apostles and the bishops who keep their faith.', refs: ['Matthew 18:18', 'John 20:21–23'] },
          { tradition: 'Most Protestants', summary: 'Peter led the first preaching of the gospel to Jews and Gentiles (Acts 2; 10). The keys are the gospel’s proclamation and church discipline, entrusted to the whole church.', refs: ['Matthew 18:18', 'Acts 2:14–41', 'Acts 10:34–48'] },
        ],
      },
      {
        issue: 'Was that authority meant to continue through a particular office?',
        perspectives: [
          { tradition: 'Roman Catholic', summary: 'Several related claims, each argued separately: apostolic succession through the bishops; the primacy of the bishop of Rome as Peter’s successor; and papal infallibility, limited to defined teaching on faith and morals. Infallibility does not claim that popes are sinless or free from error in every statement.', refs: ['Acts 1:20–26', 'Matthew 16:18–19', 'Luke 22:32'] },
          { tradition: 'Eastern Orthodox', summary: 'Apostolic succession continues in all bishops; Matthew 16 does not give the bishop of Rome universal jurisdiction over the others.', refs: ['Acts 1:20–26', 'Acts 15:6–22'] },
          { tradition: 'Anglican', summary: 'Keeps the historic episcopate in succession from the apostles, while rejecting the universal jurisdiction of the bishop of Rome.', refs: ['Acts 1:20–26', '2 Timothy 2:2'] },
          { tradition: 'Most Protestants, including Seventh-day Adventists', summary: 'The apostles’ unique role ended with them; succession is faithfulness to their teaching in Scripture, not an unbroken line of office. The Jerusalem council (Acts 15) decided together, with James giving the closing judgment.', refs: ['Acts 15:6–22', '1 Peter 5:1–4', 'Ephesians 2:20'] },
        ],
      },
    ],
    challenges: [
      { ref: 'Matthew 16:23', why: 'Moments later Jesus rebukes Peter, “Get thee behind me, Satan.” This tests readings of Peter’s role, though not papal infallibility, which makes no claim of personal sinlessness.' },
      { ref: 'Galatians 2:11–14', why: 'Paul opposes Peter to his face over his conduct.' },
      { ref: '1 Peter 5:1', why: 'Peter calls himself a fellow elder.' },
      { ref: 'Isaiah 22:22', why: 'The steward’s key in David’s house: does Matthew 16:19 echo an office with successors?' },
    ],
    synthesisPrompt: 'Compare Matthew 16:18–19 with Matthew 18:18, John 1:42 and Ephesians 2:20. Separate four questions: the rock, Peter’s authority, what the apostles shared, and succession. Where does each tradition’s case rest most?',
  },
  {
    id: 'lords-supper', topicId: '7.10', title: 'The Lord’s Supper / Eucharist',
    question: 'What happens at the Lord’s Supper: how is Christ present, and what does the meal accomplish?',
    explicit: [
      { ref: 'Matthew 26:26–28', statement: 'Jesus takes bread and says «this is my body»; he gives the cup as his blood of the new testament, shed for many for the remission of sins.' },
      { ref: 'Luke 22:19–20', statement: 'Jesus says «this do in remembrance of me».' },
      { ref: 'Luke 22:15', statement: 'Jesus institutes the Supper while eating the Passover with his disciples.' },
      { ref: '1 Corinthians 10:16–17', statement: 'The cup is «the communion of the blood of Christ» and the bread the communion of his body; though many, believers are one bread.' },
      { ref: '1 Corinthians 11:23–26', statement: 'As often as believers eat the bread and drink the cup, they show the Lord’s death till he come.' },
      { ref: '1 Corinthians 11:27–29', statement: 'Whoever eats unworthily is guilty of the body and blood of the Lord; let each examine himself.' },
      { ref: 'John 6:53–56', statement: '«Except ye eat the flesh of the Son of man, and drink his blood, ye have no life in you».' },
      { ref: 'John 6:63', statement: 'It is the spirit that quickens; «the flesh profiteth nothing»; Jesus’ words are spirit and life.' },
      { ref: 'John 13:8–10', statement: '«If I wash thee not, thou hast no part with me»; he that is washed needs only to wash his feet.' },
      { ref: 'John 13:14–15', statement: 'Jesus washes the disciples’ feet and tells them to do as he has done.' },
      { ref: 'Hebrews 10:10–14', statement: 'Christ offered one sacrifice for sins for ever and by it has perfected them that are sanctified.' },
    ],
    synthesis: [
      { statement: 'Historic Christian traditions all affirm the unique and sufficient sacrifice of Christ. They differ on whether, and in what sense, that sacrifice is made present in the Supper.', refs: ['Hebrews 10:10–14', 'Hebrews 9:25–28'], agreement: 'foundational' },
      { statement: 'The Supper grows out of Passover: Christ is the true Passover lamb, and the meal remembers a greater deliverance.', refs: ['Exodus 12:1–14', 'Luke 22:15–20', '1 Corinthians 5:7'], agreement: 'broad' },
      { statement: 'The Supper looks back to the cross, around to the unity of believers, and forward to Christ’s return.', refs: ['1 Corinthians 11:26', '1 Corinthians 10:17', 'Matthew 26:29'], agreement: 'broad' },
      { statement: 'Taking part calls for self-examination and right relationships, not only right belief about the meal.', refs: ['1 Corinthians 11:27–34', 'Matthew 5:23–24'], agreement: 'broad' },
    ],
    disputed: [
      {
        issue: 'How is Christ present in the bread and cup?',
        perspectives: [
          { tradition: 'Roman Catholic', summary: 'Transubstantiation: at the consecration the substance of bread and wine becomes Christ’s body and blood, while the appearances remain. Jesus’ words are taken at face value, and John 6 is read as eucharistic.', refs: ['Matthew 26:26–28', 'John 6:53–56', '1 Corinthians 10:16', '1 Corinthians 11:27–29'] },
          { tradition: 'Eastern Orthodox', summary: 'The bread and wine truly become Christ’s body and blood through the Holy Spirit. Orthodoxy treats this as a holy mystery and is generally reluctant to tie it to one philosophical explanation.', refs: ['John 6:53–56', 'Matthew 26:26–28', '1 Corinthians 10:16'] },
          { tradition: 'Lutheran', summary: 'Sacramental union: Christ’s true body and blood are present “in, with, and under” the bread and wine, which remain bread and wine; all who eat receive them.', refs: ['Matthew 26:26', '1 Corinthians 10:16', '1 Corinthians 11:27–29'] },
          { tradition: 'Reformed (Calvin, Presbyterian)', summary: 'Spiritual real presence: Christ’s body is in heaven, but by the Spirit believers truly feed on him through faith as they eat.', refs: ['1 Corinthians 10:16', 'John 6:63', 'Acts 3:21'] },
          { tradition: 'Anglican', summary: 'Holds a range of views, with a historic emphasis on truly receiving Christ in the sacrament without defining how; the Articles reject transubstantiation.', refs: ['1 Corinthians 10:16', 'John 6:63'] },
          { tradition: 'Methodist / Wesleyan', summary: 'A means of grace in which Christ is truly present, received by faith, without transubstantiation; the table is commonly open to all who seek him.', refs: ['1 Corinthians 10:16', 'Luke 24:30–31'] },
          { tradition: 'Memorial (Baptists, many Evangelicals)', summary: 'The bread and cup are symbols that proclaim and remember Christ’s death. Memorialists explain “this is my body” in various ways, often as figurative speech like “I am the door.”', refs: ['Luke 22:19', '1 Corinthians 11:24–26', 'John 6:63', 'John 10:9'] },
          { tradition: 'Seventh-day Adventist', summary: 'The bread and juice are emblems of Christ’s body and blood, received in remembrance and in faith; Christ is present by his Spirit to meet and strengthen his people. Unleavened bread and unfermented grape juice are used, communion is open to all believers, and it is preceded by foot washing.', refs: ['1 Corinthians 11:23–26', 'Luke 22:19–20', 'John 13:14–15', 'Matthew 18:20'] },
        ],
      },
      {
        issue: 'In what sense, if any, is the Supper a sacrifice?',
        perspectives: [
          { tradition: 'Roman Catholic and Eastern Orthodox', summary: 'The Eucharist makes sacramentally present the one sacrifice of Calvary; it is not a new or repeated sacrifice, and may properly be called a sacrificial offering.', refs: ['Malachi 1:11', 'Luke 22:19', '1 Corinthians 10:16–21'] },
          { tradition: 'Protestant (most traditions)', summary: 'The question is not whether Christ died more than once, which no tradition teaches, but what the Supper is: a thanksgiving and remembrance of the finished sacrifice, not an offering of it.', refs: ['Hebrews 7:27', 'Hebrews 9:25–28', 'Hebrews 10:10–14', 'John 19:30'] },
        ],
      },
      {
        issue: 'Is foot washing a church ordinance?',
        perspectives: [
          { tradition: 'Seventh-day Adventist, Brethren, some Anabaptists and Baptists', summary: 'Jesus commanded it («ye also ought to wash one another\'s feet»). The “ordinance of humility” renews the cleansing pictured in John 13:10 and prepares hearts for the Supper through humility and reconciliation.', refs: ['John 13:4–17', '1 Timothy 5:10'] },
          { tradition: 'Most other traditions', summary: 'An example of humble service to follow in daily life; some churches reenact it on Holy Thursday, but it is not a standing ordinance.', refs: ['John 13:15', 'Philippians 2:5–8'] },
        ],
      },
    ],
    challenges: [
      { ref: 'John 6:53–56', why: 'Eat my flesh, drink my blood: a eucharistic text, or a metaphor for believing (John 6:35, 47)?' },
      { ref: 'John 6:63', why: '“The flesh profiteth nothing”: does this rule out a physical presence, or refer to unbelieving human understanding?' },
      { ref: '1 Corinthians 11:29', why: '“Not discerning the Lord’s body”: the bread itself, or the church as Christ’s body (compare 10:17)?' },
      { ref: 'Hebrews 10:12–14', why: 'One sacrifice for sins for ever: how does this bear on calling the Eucharist a sacrifice?' },
      { ref: 'Matthew 26:29', why: 'After the words of institution, Jesus still calls the cup “this fruit of the vine.”' },
    ],
    synthesisPrompt: 'Read Matthew 26:26–29, John 6:47–63 and 1 Corinthians 10:16–17 together. Which reading accounts for all three, and where does each view have to work hardest?',
  },
  {
    id: 'baptism', topicId: '7.8', title: 'Baptism and new life',
    question: 'Who should be baptized, how, and what does baptism signify or accomplish?',
    explicit: [
      { ref: 'Matthew 28:19', statement: 'Make disciples, baptizing them.' },
      { ref: 'Acts 2:38', statement: 'Repent, and be baptized every one of you.' },
      { ref: 'Acts 22:16', statement: 'Arise, and be baptized, and wash away thy sins, calling on the name of the Lord.' },
      { ref: 'Romans 6:3–4', statement: 'Buried with him by baptism into death; raised to walk in newness of life.' },
      { ref: 'Galatians 3:27', statement: 'As many as have been baptized into Christ have put on Christ.' },
      { ref: 'Acts 8:36–38', statement: 'The Ethiopian official goes down into the water and is baptized.' },
      { ref: 'Acts 10:44–48', statement: 'Cornelius and his household receive the Holy Spirit before they are baptized in water.' },
      { ref: 'Acts 16:33', statement: 'The jailer and all his household were baptized.' },
      { ref: '1 Peter 3:21', statement: 'Baptism doth also now save us (not the putting away of the filth of the flesh, but the answer of a good conscience toward God) «by the resurrection of Jesus Christ».' },
    ],
    synthesis: [
      { statement: 'Christ commands baptism, and it signifies union with him in his death and resurrection.', refs: ['Matthew 28:19', 'Romans 6:3–4', 'Galatians 3:27'], agreement: 'broad' },
      { statement: 'In Acts, baptism typically follows hearing and repentance.', refs: ['Acts 2:38–41', 'Acts 8:35–38'], agreement: 'broad' },
    ],
    disputed: [
      {
        issue: 'Who is baptized, how, and what does baptism do?',
        perspectives: [
          { tradition: 'Roman Catholic', summary: 'Who: infants and converts. How: pouring or immersion. Meaning: a sacrament of regeneration that forgives sin and incorporates into Christ.', refs: ['John 3:5', 'Acts 2:38–39', 'Titus 3:5'] },
          { tradition: 'Eastern Orthodox', summary: 'Who: infants and converts. How: triple immersion, followed at once by chrismation and communion. Meaning: new birth and incorporation into Christ.', refs: ['Matthew 28:19', 'Romans 6:3–4'] },
          { tradition: 'Lutheran', summary: 'Who: infants and converts. How: pouring, sprinkling or immersion. Meaning: a means of grace through which God gives regeneration and forgiveness.', refs: ['Titus 3:5', '1 Peter 3:21', 'Acts 2:38–39'] },
          { tradition: 'Reformed / Presbyterian', summary: 'Who: believers and their children. How: commonly sprinkling or pouring; immersion permitted. Meaning: a sign and seal of the covenant, paralleling circumcision.', refs: ['Colossians 2:11–12', 'Acts 16:33', 'Genesis 17:7–11'] },
          { tradition: 'Anglican', summary: 'Who: infants and converts. How: pouring or immersion. Meaning: the sacrament of new birth, with varying theological emphases.', refs: ['John 3:5', 'Acts 2:38–39'] },
          { tradition: 'Methodist / Wesleyan', summary: 'Who: infants and converts. How: any mode. Meaning: a sacrament and means of grace, to be personally embraced in faith.', refs: ['Acts 2:38–39', 'Romans 6:3–4'] },
          { tradition: 'Baptist', summary: 'Who: professing believers. How: immersion. Meaning: an ordinance expressing faith and union with Christ.', refs: ['Romans 6:3–4', 'Acts 8:36–38'] },
          { tradition: 'Seventh-day Adventist', summary: 'Who: professing believers, after instruction. How: immersion. Meaning: union with Christ in his death and resurrection, repentance, and entry into new life and the church.', refs: ['Romans 6:3–4', 'Acts 2:38', 'Matthew 28:19–20'] },
          { tradition: 'Churches of Christ', summary: 'Who: professing believers. How: immersion. Meaning: closely tied to receiving forgiveness and salvation.', refs: ['Acts 2:38', 'Acts 22:16', 'Mark 16:16'] },
        ],
      },
    ],
    challenges: [
      { ref: 'Acts 16:15', why: 'Household baptisms — did they include children?' },
      { ref: '1 Peter 3:21', why: 'Baptism “saves” — by the resurrection of Jesus Christ. Sacramental or symbolic? The Greek eperōtēma (“answer”) can mean an appeal, a pledge or a response.' },
      { ref: 'Acts 10:44–48', why: 'The Spirit is given before water baptism.' },
      { ref: 'Colossians 2:11–12', why: 'Circumcision and baptism side by side.' },
    ],
    synthesisPrompt: 'Explain the imagery of death and resurrection in Romans 6 and how it shapes views on the mode of baptism.',
  },
];

export const doctrineById = (id: string) => DOCTRINES.find((d) => d.id === id);
