"use client";

import { useState,useEffect } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import styles from "./page.module.css";
import { Toaster , toast } from "react-hot-toast";
import { Sidebar, Menu, MenuItem, SubMenu } from "react-pro-sidebar";
import {
  SignOutIcon,
  GearSixIcon,
  UsersIcon,
  ShieldCheckIcon,
  BrainIcon,
  InstagramLogoIcon,
  GlobeIcon,
  CalendarIcon,
  IdentificationBadgeIcon,
  FileArrowUpIcon,
  KeyIcon,
  TrashIcon,
} from "@phosphor-icons/react";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar , AvatarFallback } from "@/components/ui/avatar";
import { LineChart , Line , XAxis , YAxis , CartesianGrid , Tooltip , ResponsiveContainer } from "recharts";
import { Pagination , PaginationContent , PaginationItem, PaginationLink , PaginationEllipsis , PaginationNext , PaginationPrevious } from "@/components/ui/pagination";
import {
  UserCircleIcon,
  MoonIcon,
  SunIcon,
  MagnifyingGlassIcon,
  ChatBubbleLeftRightIcon,
  Squares2X2Icon,
  PlusIcon,
  CodeBracketIcon,
  DocumentTextIcon,
  MapPinIcon,
} from "@heroicons/react/24/outline";
import { useAuthLogic } from "./logic";
import { EventsTable } from "./tablelogic";
import Switch from "react-switch";
import { Select , SelectTrigger , SelectValue , SelectContent , SelectItem } from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import { ArrowUpIcon , ArrowDownIcon , DotsThreeVerticalIcon,  StorefrontIcon,FacebookLogoIcon} from "@phosphor-icons/react";
import { Dialog , DialogContent ,DialogHeader , DialogTitle ,DialogTrigger,DialogDescription,DialogFooter,DialogClose } from "@/components/ui/dialog";


export default function Homepage() {
  const { username,role, logout , isDark , toggleDarkMode , currentLocale, switchLocale , gotoCalendar , gotoRoles ,fetchProfilePic,uploadProfilePic , deleteAccount} = useAuthLogic();
  const [profileDialogOpen, setProfileDialogOpen] = useState(false);
const [localProfilePic, setLocalProfilePic] = useState(null);
const [uploading, setUploading] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [checked , setChecked] =useState(false);
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [isModalOpen , setIsModalOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [searchTerm , setSearchTerm] = useState("");
  const t=useTranslations('general');
  const tside= useTranslations("sidebar");
  const tnav = useTranslations('navbar');
  const tdash=useTranslations('dashboardhead');
  const tsocials=useTranslations("socials");
  const tkeencard=useTranslations("keencard");
  const thighlights=useTranslations("highlightscard");
  const tmeet = useTranslations("meetingcard");
  const tchart = useTranslations("earningscard");
  const ttable = useTranslations("dynamictable");
  const router = useRouter();

  useEffect(() => {
  const fetchPic = async () => {
    const data = await fetchProfilePic();
    if (data?.fileName) {
      setLocalProfilePic(`http://localhost:5057/profilepics/${data.fileName}`);
    } else {
      setLocalProfilePic(null);
    }
  };

  fetchPic();
}, []);


async function handleUploadProfilePic(e) {
  const file = e.target.files[0];
  if (!file) return;

  // 1️⃣ Create a temporary local URL for live preview
  const objectUrl = URL.createObjectURL(file);
  setLocalProfilePic(objectUrl); // shows instant preview

  // 2️⃣ Start uploading
  setUploading(true);
  try {
    const data = await uploadProfilePic(file);

    // 3️⃣ Replace local preview with the server URL after upload
    if (data?.fileName) {
      setLocalProfilePic(`http://localhost:5057/profilepics/${data.fileName}`);
    }
  } finally {
    setUploading(false);
    // 4️⃣ Revoke the temporary object URL to free memory
    URL.revokeObjectURL(objectUrl);
  }
}

const handleDelete = async () => {
  try {
    await deleteAccount();
    toast.success("Account Deleted! Redirecting to Login.");
    setTimeout(() => {
      router.push("/auth");
    },1500);
  } catch (error){
    toast.error(error.message || "Failed to Delete Account");
  }
}

const handleChangePassword = async () => {
  if (newPassword !== confirmPassword) {
    toast.error("New passwords do not match");
    return;
  }

  const token = localStorage.getItem("token") || sessionStorage.getItem("token");
  if (!token) {
    toast.error("You must be logged in to change your password.");
    return;
  }

  try {
    const res = await fetch("http://localhost:5057/api/user/change-password", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
      },
      body: JSON.stringify({ CurrentPassword: currentPassword, NewPassword: newPassword }),
    });

    const data = await res.json();

    if (!res.ok) {
      toast.error(data.message || "Something went wrong");
      return;
    }

    toast.success("Password changed! Redirecting to Login…");
    setTimeout(() => {
  localStorage.removeItem("token");
  window.location.href = "http://localhost:3000/auth";
}, 1500);
  } catch (err) {
    console.error(err);
    toast.error("Network error or server unreachable");
  }
};



  const earningsData = [
  { month: "Jan", earnings: 75000 },
  { month: "Feb", earnings: 22000 },
  { month: "Mar", earnings: 45000 },
  { month: "Apr", earnings: 18500 },
  { month: "May", earnings: 85000 },
  { month: "Jun", earnings: 38000 },
  { month: "Jul", earnings: 70000 },
  { month: "Aug", earnings: 22000 },
  { month: "Sep", earnings: 38500 },
  { month: "Oct", earnings: 18500 },
  { month: "Nov", earnings: 42000 },
  { month: "Dec", earnings: 30000 },
];

  const localizedData = earningsData.map(({ month, earnings }) => ({
    month: tchart(`months.${month}`),
    earnings,
  }));

  const totalItems=15;
  const perPage=5;
  const totalPages=Math.ceil(totalItems/perPage);

  const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload || !payload.length) return null;

  return (
    <div style={{ 
     backgroundColor: 'hsl(0, 0%, 12%)',
     border: '1px solid hsl(0, 0%, 30%)',
     borderRadius: 5,
     padding: 10,
     opacity: 0.95,
     color: 'hsl(0, 0%, 98%)'
    }}>
      <p>{`Month: ${label}`}</p>
      <p>{`$${payload[0].value.toLocaleString()}`}</p>
    </div>
  );
};


  return (
    <>
    <Toaster
          position="top-center"
          reverseOrder={false}
          toastOptions={{ style: { background: "hsl(var(--background))", color: "hsl(var(--foreground))" } }}
        />
    <Dialog open={profileDialogOpen} onOpenChange={setProfileDialogOpen}>
      <DialogContent
        style={{
          position: "fixed",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          maxWidth: "400px",
          width: "90%",
          borderRadius: "10px",
          padding: "20px",
          backgroundColor: "hsl(var(--background))",
          color: "hsl(var(--foreground))",
          zIndex: 50,
        }}
      >
        <DialogHeader>
          <DialogTitle>{username}'s Profile</DialogTitle>
        </DialogHeader>

        <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginTop: '20px' }}>
          <div>
            {localProfilePic ? (
              <img
                src={localProfilePic}
                alt="Profile"
                style={{ width: 100, height: 100, borderRadius: '50%' }}
              />
            ) : (
              <UserCircleIcon className="text-gray-400 w-24 h-24" />
            )}
          </div>
          <div style={{
            width: '1px',
            backgroundColor: 'gray',
            height: '80px',
          }} />

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <button
              style={{
                padding: '10px 15px',
                borderRadius: '5px',
                border: '1px solid gray',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
              onClick={() => document.getElementById('profileUploadInput').click()}
              disabled={uploading}
            >
              <FileArrowUpIcon size={25} />
              {uploading ? "Uploading..." : "Upload Profile Pic"}
            </button>
            <input
              type="file"
              id="profileUploadInput"
              style={{ display: 'none' }}
              onChange={handleUploadProfilePic}
            />

            {/* Change Password Button */}
            <button
              style={{
                padding: '10px 15px',
                borderRadius: '5px',
                border: '1px solid gray',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
              onClick={() => setShowPasswordForm(!showPasswordForm)}
            >
              {!showPasswordForm && <KeyIcon size={25}/>}
              {showPasswordForm ? "Cancel" : "Change Password"}
            </button>

            {showPasswordForm && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '10px' }}>
                <input
                  type="password"
                  placeholder="Current Password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  style={{ padding: '8px', borderRadius: '5px', border: '1px solid gray' }}
                />
                <input
                  type="password"
                  placeholder="New Password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  style={{ padding: '8px', borderRadius: '5px', border: '1px solid gray' }}
                />
                <input
                  type="password"
                  placeholder="Re-enter New Password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  style={{ padding: '8px', borderRadius: '5px', border: '1px solid gray' }}
                />
                <button
                  onClick={handleChangePassword}
                  style={{
                    padding: '10px',
                    borderRadius: '5px',
                    border: '1px solid gray',
                    cursor: 'pointer',
                  }}
                >
                  Submit
                </button>
              </div>
            )}
             <button
        style={{
          padding: "10px 15px",
          borderRadius: "5px",
          border: "1px solid red",
          color: "red",
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          gap: "8px",
          fontWeight: "600",
          transition: "all 0.2s ease",
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.backgroundColor = "rgba(255,0,0,0.1)";
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.backgroundColor = "transparent";
        }}
        onClick={() => setIsModalOpen(true)}
      >
        <TrashIcon size={25} /> Delete Account
      </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
    {isModalOpen && (
          <div className={styles.overlay}
          onClick={() => setIsModalOpen(false)}
        >
            <div className={styles.content}
            onClick={(e) => e.stopPropagation()}
          >
             <h2 style={{ marginBottom: "10px" }}>Are you sure?</h2>
            <p style={{ marginBottom: "20px" }}>
              This action will permanently delete your account and all associated data.
              <br /> 
              This cannot be undone.
            </p>

            <div className={styles.actions}>
              <button className={styles.deletionbutton}
                onClick={() => setIsModalOpen(false)}
              >
                Cancel
              </button>
               <button className={styles.dangerbutton}
                onClick={handleDelete}
              >
                Yes, Delete
              </button>
              </div>
              </div>
              </div>
        )}


      <div className={styles.container}>
        <div className={`side ${styles.sidebar} ${collapsed ? styles.collapsed : ""}`}>
          <Sidebar
            rootStyles={{
              backgroundColor: "hsl(var(--background))",
              color: "hsl(var(--foreground))",
              position: "fixed",
              borderInlineEnd : "1px solid gray",
              height: "100%",

            }}
            collapsed={collapsed}>
              <div className={styles.collapseToggle}>
          <button onClick={() => setCollapsed(!collapsed)}>
          {collapsed ? '>>' : '<<'}
          </button>
          </div>
            <Menu
              rootStyles={{
                backgroundColor: "hsl(var(--background))",
                color: "hsl(var(--foreground))",
              }}
              menuItemStyles={{
              button: ({ level, active, disabled }) => ({
              fontSize: "0.85rem",
              height: "48px",
              backgroundColor: active
              ? isDark
              ? "rgba(255,255,255,0.1)"
              : "rgba(0,0,0,0.05)"
              : "transparent",
         "&:hover": {
            backgroundColor: isDark
         ? "rgba(255,255,255,0.15)"
         : "rgba(0,0,0,0.08)",
     },
   }),
  }}

            >
              <MenuItem className="sidething" icon={<Squares2X2Icon className="sideicons" />}>
                {tside('dashboard')}
              </MenuItem>

              <div className="submenu-group">
                <MenuItem onClick={gotoCalendar} className="sidething submenu-item" icon={<CalendarIcon size={30}/>}
                style={{
                  backgroundColor: "hsl(var(--background))",
                  color: "hsl(var(--foreground))",
                }}>{tside('calendar')}</MenuItem>
              </div>

              <MenuItem
                style={{
                  opacity: "0.6",
                  fontWeight: "bold",
                  cursor: "default",
                  userSelect: "none",
                }}
                className="sidetitle"
              >
                {tside('user')}
              </MenuItem>

              <SubMenu className="sidesubm" icon={<UserCircleIcon className="sideicons" />} label={tside('profilee')} />
              <SubMenu className="sidesubm" icon={<GearSixIcon size={30} className="sideicons" />} label={tside('my account')} />
              <SubMenu className="sidesubm" icon={<UsersIcon size={30} className="sideicons" />} label={tside('network')} />
              <SubMenu className="sidesubm" icon={<ShieldCheckIcon size={30} className="sideicons" />} label={tside('authentication')} />

              <MenuItem
                style={{
                  opacity: "0.6",
                  fontWeight: "bold",
                  cursor: "default",
                  userSelect: "none",
                }}
                className="sidetitle"
              >
                {tside('apps')}
              </MenuItem>
              <MenuItem onClick={gotoRoles} className="sidething submenu-item" icon={<IdentificationBadgeIcon size={30}/>}
                style={{
                  backgroundColor: "hsl(var(--background))",
                  color: "hsl(var(--foreground))",
                }}>{tside('checkrole')}</MenuItem>

              <SubMenu className="sidesubm" icon={<UsersIcon size={30} className="sideicons" />} label={tside('storeC')} />

              <MenuItem
                suffix={
                  <span
                    style={{
                      backgroundColor: "hsl(var(--background))",
                      color: "hsl(var(--foreground))",
                      border: "1px solid grey",
                      borderRadius: "5px",
                      padding: "2px 8px",
                    }}
                  >
                    {tside('soon')}
                  </span>
                }
                className="sidething"
                icon={<GearSixIcon size={30} className="sideicons" />}
              >
                {tside('storeA')}
              </MenuItem>

              <MenuItem
                suffix={
                  <span
                    style={{
                      backgroundColor: "hsl(var(--background))",
                      color: "hsl(var(--foreground))",
                      border: "1px solid grey",
                      borderRadius: "5px",
                      padding: "2px 8px",
                    }}
                  >
                    {tside('soon')}
                  </span>
                }
                className="sidething"
                icon={<CodeBracketIcon className="sideicons" style={{ width: 30, height: 30 }} />}
              >
                {tside('storeS')}
              </MenuItem>

              <MenuItem
                suffix={
                  <span
                    style={{
                      backgroundColor: "hsl(var(--background))",
                      color: "hsl(var(--foreground))",
                      border: "1px solid grey",
                      borderRadius: "5px",
                      padding: "2px 8px",
                    }}
                  >
                    {tside('soon')}
                  </span>
                }
                className="sidething"
                icon={<BrainIcon size={30} className="sideicons" />}
              >
                {tside('ai')}
              </MenuItem>

              <MenuItem
                suffix={
                  <span
                    style={{
                      backgroundColor: "hsl(var(--background))",
                      color: "hsl(var(--foreground))",
                      border: "1px solid grey",
                      borderRadius: "5px",
                      padding: "2px 8px",
                    }}
                  >
                    {tside('soon')}
                  </span>
                }
                className="sidething"
                icon={<DocumentTextIcon className="sideicons" style={{ width: 30, height: 30 }} />}
              >
                {tside('invoice')}
              </MenuItem>
            </Menu>
          </Sidebar>
        </div>

        <div className={styles.mainContent}>
          <nav className={`${styles.navbar} ${collapsed ? styles.collapsed : ""}`}>
            <div className={styles.leftMenu}>
              <span className={styles.menuItem}>{tnav('home')}</span>
              <span onClick={gotoCalendar} className={styles.menuItem}>{tnav('calendar')}</span>
            </div>

            <div className={styles.rightContainer}>
              <button className={styles.iconButton} title={tnav('search')}>
                <MagnifyingGlassIcon className={styles.iconSvg} />
              </button>
              <button className={styles.iconButton} title={tnav('addImages')}>
                <PlusIcon className={styles.iconSvg} />
              </button>
              <button className={styles.iconButton} title={tnav('messaging')}>
                <ChatBubbleLeftRightIcon className={styles.iconSvg} />
              </button>
              <button className={styles.iconButton} title={tnav('more')}>
                <Squares2X2Icon className={styles.iconSvg} />
              </button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
  <button className={styles.profileIcon}>
    {localProfilePic ? (
      <div
        style={{
          borderRadius: '50%',
          overflow: 'hidden',
        }}
      >
        <img
          src={localProfilePic}
          alt="Profile"
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
          }}
        />
      </div>
    ) : (
      <UserCircleIcon className={styles.iconSvg} />
    )}
  </button>
</DropdownMenuTrigger>

                <DropdownMenuContent align="end" className={styles.dropdownContent}>
                  <div className={styles.usernameText}>{username}</div>
                  <div className={styles.userrole}>[{role}]</div>
                  <div className={styles.dropdowndivider}></div>
                  <DropdownMenuItem onClick={toggleDarkMode} className={styles.dropdownItem}>
                    {isDark ? (
                      <>
                      <SunIcon className={styles.iconSvg}/>
                      {tnav('lightMode')}
                      </>
                    ) : (
                      <>
                      <MoonIcon className={styles.iconSvg} />
                      {tnav('darkMode')}
                      </>
                    )}
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={switchLocale} className={styles.dropdownItem}>
                    <GlobeIcon className={styles.iconSvg} />
                    {currentLocale === 'en' ? 'Arabic' : 'English'}
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={logout} className={styles.dropdownItem}>
                    <SignOutIcon size={20} weight="bold" />
                    {tnav('logout')}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </nav>

          <div className={styles.dashboardHeader}>
            <div className={styles.headerText}>
              <h1 className={styles.title}>{tdash('title')}</h1>
              <p className={styles.description}>{tdash('description')}</p>
            </div>
            <button className={styles.viewProfileButton} onClick={() => setProfileDialogOpen(true)}>{tdash('view profile')}</button>
          </div>
          <div className={styles.cardsContainer}>
          <div className={styles.leftCards}>
          <div className={styles.cardGrid}>
  <Card className={styles.card}>
    <CardContent className={styles.cardContent}>
      <div className={styles.logo}><img src="https://www.svgrepo.com/show/157006/linkedin.svg"/></div>
      <div className={styles.number}>9.3{t('number')}</div>
      <div className={styles.text}>{tsocials('linkedintext')}</div>
    </CardContent>
  </Card>

  <Card className={styles.card}>
    <CardContent className={styles.cardContent}>
      <div className={styles.logo}><img src="https://www.svgrepo.com/show/13671/youtube.svg"/></div>
      <div className={styles.number}>24{t('number')}</div>
      <div className={styles.text}>{tsocials('youtubetext')}</div>
    </CardContent>
  </Card>

  <Card className={styles.card}>
    <CardContent className={styles.cardContent}>
      <div className={styles.logo}><img src="https://www.svgrepo.com/show/13639/instagram.svg"/></div>
      <div className={styles.number}>608</div>
      <div className={styles.text}>{tsocials('instagramtext')}</div>
    </CardContent>
  </Card>

  <Card className={styles.card}>
    <CardContent className={styles.cardContent}>
      <div className={styles.logo}><img src="https://www.svgrepo.com/show/452114/tiktok.svg"/></div>
      <div className={styles.number}>2.5{t('number')}</div>
      <div className={styles.text}>{tsocials('tiktoktext')}</div>
    </CardContent>
  </Card>
</div>
<Card className={styles.highlightsCard}>
  <CardContent className={styles.highlightsContent}>
    <div className={styles.highlightsHeader}>
      <h2>{thighlights('header')}</h2>
      <button className={styles.iconButton}>
        <DotsThreeVerticalIcon size={20} />
      </button>
    </div>
    <hr className={styles.divider} />

    <div className={styles.allTimeSales}>
      <div className={styles.label}>{thighlights('label')}</div>
      <div className={styles.salesNumberProgress}>
        <span className={styles.salesNumber}>$295.7{t('number')}</span>
        <span className={styles.progressUp}>
          <ArrowUpIcon /> 2.7%
        </span>
      </div>
    </div>

    <div className={styles.segmentedBar}>
      <div className={styles.metronicBarSegment} title="Metronic: 45%"></div>
      <div className={styles.bundleBarSegment} title="Bundle: 30%"></div>
      <div className={styles.metronicNextBarSegment} title="MetronicNext: 25%"></div>
    </div>

    <div className={styles.barLegend}>
      <span><div className={styles.greenDot}></div> Metronic</span>
      <span><div className={styles.redDot}></div> Bundle</span>
      <span><div className={styles.purpleDot}></div> MetronicNext</span>
    </div>

    <hr className={styles.divider} />

    <ul className={styles.highlightsList}>
      <li>
        <div className={styles.listLeft}>
          <StorefrontIcon size={18} />
          <span>{thighlights('store')}</span>
        </div>
        <div className={styles.listRight}>
          <span>$172{t('number')}</span>
          <span className={styles.progressUp}>
            <ArrowUpIcon /> 3.9%
          </span>
        </div>
      </li>
      <li>
        <div className={styles.listLeft}>
          <FacebookLogoIcon size={18} />
          <span>{thighlights('facebook')}</span>
        </div>
        <div className={styles.listRight}>
          <span>$85{t('number')}</span>
          <span className={styles.progressDown}>
            <ArrowDownIcon /> 0.7%
          </span>
        </div>
      </li>
      <li>
        <div className={styles.listLeft}>
          <InstagramLogoIcon size={18} />
          <span>{thighlights('instagram')}</span>
        </div>
        <div className={styles.listRight}>
          <span>$36{t('number')}</span>
          <span className={styles.progressUp}>
            <ArrowUpIcon /> 8.2%
          </span>
        </div>
      </li>
    </ul>
  </CardContent>
</Card>
<Card className={styles.meetingCard}>
  <CardContent className={styles.meetingContent}>
    <div className={styles.meetingHeader}>
  <div className={styles.meetingTextBlock}>
    <div className={styles.meetingTitle}>{tmeet('title')}</div>
     <div className={styles.meetingTime}>{tmeet('time')}</div>
  </div>
  <div className={styles.meetingIcon}>
    <img src="https://www.svgrepo.com/show/452140/zoom.svg" alt="Zoom App" />
  </div>
</div>
    <div className={styles.meetingDescription}>
      {tmeet ('description')}
    </div>
<div className={styles.infoBox}>
        <div className={styles.infoLabels}>
          <div className={styles.infoLabel}>
            <MapPinIcon className={styles.icon} />
            <span>{tmeet('loc')}</span>
          </div>
          <div className={styles.infoLabel}>
            <UsersIcon className={styles.icon} />
            <span>{tmeet('team')}</span>
          </div>
        </div>

        <div className={styles.infoValues}>
          <div className={styles.location}>{tmeet('location')}</div>
          <div className={styles.meetingAvatars}>
            {["AL", "CR", "NM", "SK"].map((initial, idx) => (
              <Avatar key={idx} className={styles.meetingAvatar}>
                <AvatarFallback>{initial}</AvatarFallback>
              </Avatar>
            ))}
          </div>
        </div>
      </div>
    <button className={styles.joinButton}>{tmeet('joinbutton')}</button>
  </CardContent>
</Card>
</div>
<div className={styles.rightCards}>
   <Card className={styles.keencard}>
      <CardContent>
  <div className={styles.keenCardContent}>
    <div className={styles.keenAvatars}>
    {["AL", "CR", "NM", "SK"].map((initial, idx) => (
      <Avatar key={idx} className={styles.keenAvatar}>
        <AvatarFallback>{initial}</AvatarFallback>
      </Avatar>
    ))}
  </div>
    <h2>
      {tkeencard.rich('connectmessage', {
        highlight: (children) => <span className={styles.keenthemesHighlight}>{children}</span>,
      })}
    </h2>
    <p>
      {tkeencard('connectdescription')}
    </p>
  </div>
  <div className={styles.getStartedWrapper}>
    <button className={styles.getStartedButton}>{tkeencard('connectbutton')}</button>
  </div>
</CardContent>

    </Card>
    <Card className={styles.chartCard}>
      <CardContent>
        <div className={styles.earningContainer}>
          <div className={styles.chartCardHeader}>
          <h2 className={styles.earningsTitle}>{tchart('title')}</h2>
          <div className={styles.chartHeaderRight}>
            <Switch 
            checked={checked} 
            onChange={setChecked}
            height={20}
            width={40}
            />
            <label>{tchart('referrals')}</label>
            <Select className={styles.selectMenu}>
      <SelectTrigger className={styles.selectTrigger}>
        <SelectValue placeholder={tchart('period')} />
      </SelectTrigger>
      <SelectContent className={styles.SelectContent}>
        <SelectItem className={styles.selectItem} value="week">{tchart('week')}</SelectItem>
        <SelectItem className={styles.selectItem} value="month">{tchart('month')}</SelectItem>
        <SelectItem className={styles.selectItem} value="year">{tchart('year')}</SelectItem>
      </SelectContent>
    </Select>
          </div>
          </div>
          <div dir={currentLocale === 'ar'? 'rtl' : 'ltr'}>
          <ResponsiveContainer width="100%" height={250}>
        <LineChart
          data={localizedData}
          margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
        >
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="month" reversed={currentLocale==='ar'} />
          <YAxis
            ticks={[0, 20000, 40000, 60000, 80000, 100000]}
            domain={[0, 100000]}
            tickFormatter={(v) => `$${v / 1000}k`}
          />
          <Tooltip 
          content={<CustomTooltip />}
          />
          <Line
            type="monotone"
            dataKey="earnings"
            stroke="#4f46e5"
            strokeWidth={3}
            dot={{ r: 4 }}
            activeDot={{ r: 6 }}
          />
        </LineChart>
      </ResponsiveContainer>
      </div>
        </div>
      </CardContent>
    </Card>
    <Card className={styles.teamsCard}>
  <CardContent className={styles.cardContent}>
    <div className={styles.headerwithSearch}>
    <h2 className={styles.heading}>{ttable('teamtitle')}</h2>
  
    <div className={styles.searchContainer}>
      <MagnifyingGlassIcon className={styles.searchIcon}/>
      <input
      type="text"
      placeholder={ttable('search')}
      className={styles.searchInput}
      value={searchTerm}
      onChange={(e) => setSearchTerm(e.target.value)}
      />
    </div>
    </div>
    <EventsTable currentLocale={currentLocale} styles={styles} role={role}/>

    {/* <Table className={styles.table}>
  <TableHeader className={styles.tableHeader}>
    <TableRow className={styles.tableRow}>
      <TableHead className={styles.tableHead}>
        <input type="checkbox" className={styles.checkboxCell} />
      </TableHead>
       <TableHead
        className={styles.tableHeadTeam}
        style={{ cursor: "pointer" }}
        onClick={() => handleSort("name")}
      >
        <div className={styles.sortableHeader}>
        {ttable('teamtitle')}{" "}
        {sortConfig.key === "name" &&
          (sortConfig.direction === "asc" ? (
            <SortAscendingIcon size={16} />
          ) : (
            <SortDescendingIcon size={16} />
          ))}
          </div>
      </TableHead>
      <TableHead
        className={styles.tableHead}
        style={{ cursor: "pointer" }}
        onClick={() => handleSort("rating")}
      >
        <div className={styles.sortableHeader}>
        {ttable('ratingtitle')}{" "}
        {sortConfig.key === "rating" &&
          (sortConfig.direction === "asc" ? (
            <SortAscendingIcon size={16} />
          ) : (
            <SortDescendingIcon size={16} />
          ))}
          </div>
      </TableHead>
      <TableHead
        className={styles.tableHead}
        style={{ cursor: "pointer" }}
        onClick={() => handleSort("modified")}
      >
        <div className={styles.sortableHeader}>
        {ttable('datetitle')}{" "}
        {sortConfig.key === "modified" &&
          (sortConfig.direction === "asc" ? (
            <SortAscendingIcon size={16} />
          ) : (
            <SortDescendingIcon size={16} />
          ))}
          </div>
      </TableHead>
      <TableHead className={styles.tableHead}>{ttable('memberstitle')}</TableHead>
    </TableRow>
  </TableHeader>
  <TableBody className={styles.tableBody}>
   {sortedTeams.map((team, i) => {
  const date = new Date(team.modified);
  const formattedDate = new Intl.DateTimeFormat(currentLocale, {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);

  return (
    <TableRow key={i} className={styles.tableRow}>
      <TableCell className={styles.checkboxCell}>
        <input type="checkbox" className={styles.checkbox} />
      </TableCell>
      <TableCell className={styles.tableCell}>
        <div className={styles.teamName}>{ttable(`teams.${team.name}.name`)}</div>
        <div className={styles.teamDesc}>{ttable(`teams.${team.name}.desc`)}</div>
      </TableCell>
      <TableCell className={styles.tableCell}>
        <div className={styles.rating}>
          {[...Array(Math.floor(team.rating))].map((_, idx) => (
            <StarIcon key={idx} className={styles.starIcon} />
          ))}
          {team.rating % 1 >= 0.5 && (
            <div className={styles.halfStar} key="half">
              <StarIcon className={styles.starIcon} />
            </div>
          )}
        </div>
      </TableCell>
      <TableCell className={styles.tableCell}>{formattedDate}</TableCell>
      <TableCell className={styles.tableCell}>
        <div className={styles.avatarGroup}>
          {team.members.map((initial, idx) => (
            <Avatar key={idx} className={styles.avatar}>
              <AvatarFallback className={styles.avatarFallback}>
                {initial}
              </AvatarFallback>
            </Avatar>
          ))}
        </div>
      </TableCell>
    </TableRow>
  );
})}

  </TableBody>
</Table>
*/}
    <div className={styles.paginationContainer}>
  <div className={styles.paginationInfo}>1–5 of {totalItems}</div>
  <Pagination>
    <PaginationContent className={styles.paginationContent}>
      <PaginationItem>
        <PaginationPrevious href="#" className={styles.prevNextButton}/>
      </PaginationItem>
      {[...Array(totalPages)].map((_, idx) => {
        const page = idx + 1;
        return (
          <PaginationItem key={page}>
            <PaginationLink href="#" className={styles.paginationLink}>
              {page}
            </PaginationLink>
          </PaginationItem>
        );
      })}
      {totalPages > 3 && (
        <PaginationItem>
          <PaginationEllipsis />
        </PaginationItem>
      )}
      <PaginationItem>
        <PaginationNext href="#" className={styles.prevNextButton}/>
      </PaginationItem>
    </PaginationContent>
  </Pagination>
</div>
  </CardContent>
</Card>
</div>
</div>

        </div>
      </div>
    </>
  );
}