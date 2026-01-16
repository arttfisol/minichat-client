# MiniChat Client
A modern real-time chat application built with Next.js, TypeScript, and Tailwind CSS. Features include user management, conversation threads, real-time messaging with Socket.IO
<br/><br/>

## Prerequisites
- Node.js 18+ installed
- Backend API server running on port 4040 (or configured via environment variables)


## Getting Started

### Installation

```bash
npm install
```

### Configuration (Optional)

The application connects to `http://localhost:4040` by default. (you can run without .env file)

You can override this by creating a `.env` file:

```
cat << EOF > .env
NEXT_PUBLIC_API_URL=http://localhost:4040
NEXT_PUBLIC_SOCKET_URL=http://localhost:4040
EOF
```

### Running the Application

```bash
npm run dev
```

The application will start on `http://localhost:3000` (or the next available port).

## Usage Guide

### First-Time Access

When you first visit the application at the root URL (`/`):

#### Without query string `userId` or Invalid `userId`
- **Create User Page** will be displayed
- Enter a **User ID** and **Name**
- Click **Create** to register
- Automatically redirected to the chat page with your new userId

#### With Valid userId
- **Chat Page** loads with your conversations
- Access the app via: `http://localhost:3000?userId=YOUR_USER_ID`
<br/><br/>
### Chat Interface

#### Left Panel - Conversations
- **New Chat Button** (top)
  - Click to create a new conversation
  - Enter the participant's User ID
  - **Requirements:**
    - User ID must exist in the system
    - Cannot create duplicate conversations
    - Cannot chat with yourself
  - If successful, the new conversation appears in the list

- **Conversation List**
  - Sorted by most recent activity (newest at top)
  - Shows: participant name, last message preview, and timestamp
  - **Load More** button appears at the bottom when there are more than 10 conversations

#### Right Panel - Messages
- **Message Display**
  - Your messages appear on the right (blue background)
  - Other user's messages appear on the left (gray background)
  - Shows sender name and message content
  - Sorted with newest messages at the bottom
  - **Load More** button appears at the top when there are more than 10 messages

- **Message Input**
  - Text box fixed at the bottom
  - Type your message and press **Send** or hit **Enter**
<br/><br/>
### Real-time Updates

- Messages appear instantly when received
- Conversation list updates automatically
- Conversations with new messages move to the top
<br/><br/>
### Edge Cases

#### Deleted Users
If a user is deleted after conversations were created:
- Their name will display as **"Unknown"** in both conversation list and messages
- This occurs because the system cannot fetch user information
- Existing conversations and messages remain accessible
<br/><br/>
## Features in Detail

### Pagination
- **Conversations:** Default limit of 10, load more from bottom
- **Messages:** Default limit of 10, load more from top
- Scroll smoothly to view more content

### Message Sending
- Type in the input box
- Click **Send** or press **Enter**
- Message appears immediately (optimistic update)
- Focus returns to input for quick follow-up messages

### Error Handling
- **Create User:** Errors display below the input with red border
- **New Conversation:** Errors display below the participant ID input
- Clear errors automatically when you start typing

### Responsive Design
- Fixed conversation width (400px)
- Flexible message panel
- All conversations have consistent height
- Bold black borders (4px) for clear visual separation

## Technical Stack

- **Framework:** Next.js 14 with App Router
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **Font:** PT Sans (Google Fonts)
- **Real-time:** Socket.IO Client
- **State Management:** React Hooks

## Project Structure

```
minichat-client/
├── app/
│   ├── layout.tsx          # Root layout with PT Sans font
│   ├── page.tsx            # Main chat page with authentication
│   ├── globals.css         # Global styles with Tailwind
│   └── ClientWrapper.tsx   # Suspense wrapper for useSearchParams
├── components/
│   ├── CreateUser.tsx      # User creation form
│   ├── ConversationList.tsx # Left panel - conversation list
│   └── MessagePanel.tsx    # Right panel - messages and input
├── lib/
│   ├── api.ts              # API client functions
│   ├── socket.ts           # Socket.IO connection setup
│   └── utils.ts            # Utility functions (time format, etc.)
├── types/
│   └── index.ts            # TypeScript type definitions
├── next.config.js          # Next.js configuration
├── tailwind.config.ts      # Tailwind CSS configuration
├── tsconfig.json           # TypeScript configuration
├── postcss.config.js       # PostCSS configuration
├── package.json            # Dependencies and scripts
├── package-lock.json       # Locked dependencies
└── README.md               # Project documentation
```

## API Integration

The application expects the following backend endpoints:

### User Management
- `POST /users` - Create a new user
- `GET /users/me` - Get current user info

### Conversations
- `GET /conversations` - List conversations (paginated)
- `POST /conversations` - Create a new conversation

### Messages
- `GET /conversations/:id/messages` - Get messages (paginated)
- `POST /messages` - Send a new message

### Socket.IO Events
- `new_message` - Receive real-time message updates

## Building for Production

```bash
npm run build
npm start
```