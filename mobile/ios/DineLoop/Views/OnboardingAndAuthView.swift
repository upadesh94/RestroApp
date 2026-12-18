import SwiftUI

struct OnboardingAndAuthView: View {
    @EnvironmentObject var store: DineLoopStore
    @State private var name = "Alex Sharma"
    @State private var phone = "+91 98765 43210"
    @State private var otpStep = false
    @State private var otp = "1234"

    var body: some View {
        let p = store.palette

        VStack(alignment: .leading, spacing: 18) {
            HStack {
                Text("DINELOOP • YOUR TABLE. YOUR WAY.")
                    .font(.caption2.bold())
                    .foregroundColor(p.textSecondary)
                Spacer()
                Button {
                    store.toggleTheme()
                } label: {
                    Image(systemName: store.isDarkTheme ? "sun.max.fill" : "moon.fill")
                        .foregroundColor(p.primary)
                        .padding(8)
                        .background(p.surfaceElevated)
                        .clipShape(Circle())
                }
            }

            Spacer()

            Image(store.isDarkTheme ? "rest_ember" : "food_iced_latte")
                .resizable()
                .scaledToFill()
                .frame(maxWidth: .infinity)
                .frame(height: 190)
                .clipped()
                .clipShape(RoundedRectangle(cornerRadius: 28))
                .animation(.easeInOut(duration: 0.3), value: store.isDarkTheme)

            Text("Great food brings people together.")
                .font(.largeTitle.weight(.heavy))
                .foregroundColor(p.textPrimary)

            Text("Scan table QR codes, share live carts with friends, and earn rewards across every DineLoop cafe.")
                .font(.subheadline)
                .foregroundColor(p.textSecondary)

            if !otpStep {
                TextField("Your Name", text: $name)
                    .textFieldStyle(.roundedBorder)
                TextField("Mobile Number", text: $phone)
                    .textFieldStyle(.roundedBorder)
                Button {
                    otpStep = true
                } label: {
                    Text("Send OTP")
                        .font(.subheadline.weight(.heavy))
                        .foregroundColor(p.onPrimary)
                        .frame(maxWidth: .infinity)
                        .padding(.vertical, 14)
                        .background(p.primary)
                        .clipShape(Capsule())
                }
            } else {
                TextField("4-Digit OTP (1234)", text: $otp)
                    .textFieldStyle(.roundedBorder)
                Button {
                    store.userName = name
                    store.userPhone = phone
                    store.isGuest = false
                    store.showOnboarding = false
                } label: {
                    Text("Verify & Get Started")
                        .font(.subheadline.weight(.heavy))
                        .foregroundColor(p.onPrimary)
                        .frame(maxWidth: .infinity)
                        .padding(.vertical, 14)
                        .background(p.primary)
                        .clipShape(Capsule())
                }
            }

            Spacer()

            Button {
                store.userName = "Guest Diner"
                store.isGuest = true
                store.showOnboarding = false
            } label: {
                Text("Continue as Guest")
                    .font(.subheadline.bold())
                    .foregroundColor(p.textPrimary)
                    .frame(maxWidth: .infinity)
                    .padding(.vertical, 12)
                    .overlay(Capsule().stroke(p.borderSubtle))
            }
        }
        .padding(24)
        .background(p.background.ignoresSafeArea())
    }
}
