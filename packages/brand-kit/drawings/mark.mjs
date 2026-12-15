// The wordmark's C has a shorter, upturned stroke here to leave the spark clear at tab size.
const letter = `M8 159
  C8 78 85 5 163 5
  C201 5 225 20 225 46
  C225 72 201 96 171 96
  C151 96 139 86 139 71
  C139 54 154 46 164 46
  Q170 46 173 49
  C181 39 176 30 164 30
  C135 30 91 81 91 134
  C91 171 109 192 142 192
  C178 192 207 168 224 168
  C247 168 232 203 205 223
  C181 241 143 251 106 251
  C44 251 8 218 8 159Z`

const spark = `M184 105
  C191 126 197 132 220 138
  C197 144 191 150 184 171
  C177 150 171 144 148 138
  C171 132 177 126 184 105Z`

export const mark = (color, accent) => `<path fill="${color}" d="${letter}"/>
<path fill="${accent}" d="${spark}"/>`
