import SwiftUI

struct DineLoopPalette {
    let background: Color
    let surface: Color
    let surfaceElevated: Color
    let primary: Color
    let onPrimary: Color
    let textPrimary: Color
    let textSecondary: Color
    let borderSubtle: Color
    let accentCoral: Color
    let vegGreen: Color

    static let emberDark = DineLoopPalette(
        background: Color(hex: 0x0E0C0B),
        surface: Color(hex: 0x181513),
        surfaceElevated: Color(hex: 0x241F1C),
        primary: Color(hex: 0xF58220),
        onPrimary: .white,
        textPrimary: Color(hex: 0xFAF7F4),
        textSecondary: Color(hex: 0xB0A79F),
        borderSubtle: Color.white.opacity(0.09),
        accentCoral: Color(hex: 0xFF6B4A),
        vegGreen: Color(hex: 0x10B981)
    )

    static let creamEspresso = DineLoopPalette(
        background: Color(hex: 0xF5F0E8),
        surface: .white,
        surfaceElevated: Color(hex: 0xEDE6DC),
        primary: Color(hex: 0x3B281E),
        onPrimary: Color(hex: 0xFAF7F2),
        textPrimary: Color(hex: 0x231812),
        textSecondary: Color(hex: 0x6E6157),
        borderSubtle: Color(hex: 0x3B281E).opacity(0.10),
        accentCoral: Color(hex: 0xC86D2D),
        vegGreen: Color(hex: 0x10B981)
    )
}

extension Color {
    init(hex: UInt32, alpha: Double = 1.0) {
        let r = Double((hex >> 16) & 0xFF) / 255.0
        let g = Double((hex >> 8) & 0xFF) / 255.0
        let b = Double(hex & 0xFF) / 255.0
        self.init(.sRGB, red: r, green: g, blue: b, opacity: alpha)
    }
}
