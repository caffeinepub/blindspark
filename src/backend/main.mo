import Array "mo:core/Array";
import Principal "mo:core/Principal";
import Map "mo:core/Map";
import Runtime "mo:core/Runtime";
import Storage "blob-storage/Storage";
import MixinStorage "blob-storage/Mixin";
import AccessControl "authorization/access-control";
import MixinAuthorization "authorization/MixinAuthorization";
import Text "mo:core/Text";
import Iter "mo:core/Iter";
import Order "mo:core/Order";
import Time "mo:core/Time";
import List "mo:core/List";
import Set "mo:core/Set";

actor {
  type Age = Nat;
  type Media = {
    voiceIntro : Storage.ExternalBlob;
    photoVault : Storage.ExternalBlob;
  };

  type Gender = {
    #man;
    #woman;
    #nonbinary;
    #notDisclosed;
  };

  type Orientation = {
    #straight;
    #gay;
    #bisexual;
    #asexual;
    #other;
  };

  type ProfileQuestionAnswers = {
    question1 : Text;
    question2 : Text;
    question3 : Text;
  };

  public type PersistentProfile = {
    id : Nat;
    principal : Principal;
    name : Text;
    age : Age;
    gender : Gender;
    orientation : Orientation;
    bio : Text;
    personalityTags : [Text];
    questionAnswers : ProfileQuestionAnswers;
    media : Media;
  };

  type Message = {
    sender : Principal;
    content : Text;
    timestamp : Time.Time;
  };

  public type MatchStatus = {
    #pending;
    #active;
    #revealed;
    #ended;
  };

  type Match = {
    id : Nat;
    userA : Principal;
    userB : Principal;
    status : MatchStatus;
    compatibilityScore : Nat;
    messages : [Message];
    messageCount : Nat;
    revealRequestedByA : Bool;
    revealRequestedByB : Bool;
    revealUnlocked : Bool;
  };

  module Match {
    public func compare(match1 : Match, match2 : Match) : Order.Order {
      Nat.compare(match1.compatibilityScore, match2.compatibilityScore);
    };
  };

  public type UserProfile = {
    name : Text;
  };
  module UserProfile {
    public func compare(userProfile1 : UserProfile, userProfile2 : UserProfile) : Order.Order {
      Text.compare(userProfile1.name, userProfile2.name);
    };
  };

  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);
  include MixinStorage();

  let profiles = Map.empty<Principal, PersistentProfile>();
  let matches = Map.empty<Nat, Match>();
  let blockedUsers = Map.empty<Principal, Set.Set<Nat>>();
  let iceBreakerPrompts = Map.empty<Nat, Text>();
  let userProfiles = Map.empty<Principal, UserProfile>();

  // ===== Unique ID Generation =====
  var nextId = 0;
  func generateId() : Nat {
    nextId += 1;
    nextId;
  };

  // ===== Persistent Functions =====

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    userProfiles.get(caller);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can perform this action");
    };
    userProfiles.add(caller, profile);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public query ({ caller }) func getPersistentProfile(user : Principal) : async PersistentProfile {
    switch (profiles.get(user)) {
      case (null) { Runtime.trap("You must create a profile first.") };
      case (?profile) { profile };
    };
  };

  public query ({ caller }) func getPersistentProfiles() : async [PersistentProfile] {
    profiles.values().toArray();
  };

  public shared ({ caller }) func savePersistentProfile(profile : PersistentProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can perform this action");
    };
    profiles.add(caller, profile);
  };
};
